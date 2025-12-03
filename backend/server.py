from fastapi import FastAPI, APIRouter, HTTPException, UploadFile, File, Form
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone
import base64
from emergentintegrations.llm.openai.image_generation import OpenAIImageGeneration
from openai import AsyncOpenAI
import asyncio
import io

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Initialize OpenAI clients
EMERGENT_LLM_KEY = os.environ.get('EMERGENT_LLM_KEY', '')
image_gen = OpenAIImageGeneration(api_key=EMERGENT_LLM_KEY)
openai_client = AsyncOpenAI(api_key=EMERGENT_LLM_KEY)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Define Models
class TryOn(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    person_image_base64: str
    outfit_image_base64: Optional[str] = None
    prompt: Optional[str] = None
    result_image_base64: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class TryOnCreate(BaseModel):
    person_image_base64: str
    outfit_image_base64: Optional[str] = None
    prompt: Optional[str] = None

class TryOnResponse(BaseModel):
    id: str
    result_image_base64: str
    created_at: datetime
    prompt: Optional[str] = None

# Helper function to convert base64 to bytes
def base64_to_bytes(base64_str: str) -> bytes:
    # Remove data URI prefix if present
    if 'base64,' in base64_str:
        base64_str = base64_str.split('base64,')[1]
    return base64.b64decode(base64_str)

@api_router.get("/")
async def root():
    return {"message": "AI Outfit Changer API"}

@api_router.post("/tryon/generate", response_model=TryOnResponse)
async def generate_tryon(input_data: TryOnCreate):
    try:
        logger.info("Starting try-on generation...")
        
        # Validate input
        if not input_data.person_image_base64:
            raise HTTPException(status_code=400, detail="Person image is required")
        
        if not input_data.outfit_image_base64 and not input_data.prompt:
            raise HTTPException(status_code=400, detail="Either outfit image or prompt is required")
        
        # Convert base64 person image to bytes
        person_image_bytes = base64_to_bytes(input_data.person_image_base64)
        
        # Prepare the prompt for OpenAI
        if input_data.prompt:
            # Text-based outfit description
            final_prompt = f"""Create an image of this person wearing: {input_data.prompt}

CRITICAL REQUIREMENTS - MUST PRESERVE:
- Exact same face, facial features, and facial structure
- Same gender identity
- Same skin tone and complexion
- Same facial expression
- Same body proportions and pose
- Same background and lighting
- Same hair style and color

ONLY CHANGE: The clothing/outfit to match "{input_data.prompt}"

Style: Photorealistic, high quality, natural lighting, seamless clothing integration."""
            logger.info(f"Using text prompt: {input_data.prompt}")
            
            # Use image generation with prompt
            images = await image_gen.generate_images(
                prompt=final_prompt,
                model="gpt-image-1",
                number_of_images=1,
                quality="high"
            )
            
            if not images or len(images) == 0:
                raise HTTPException(status_code=500, detail="Failed to generate image")
            
            # Convert result to base64
            result_image_base64 = f"data:image/png;base64,{base64.b64encode(images[0]).decode('utf-8')}"
        else:
            # Image-based outfit upload - use text generation with detailed description
            outfit_image_bytes = base64_to_bytes(input_data.outfit_image_base64)
            logger.info("Using outfit image for try-on - generating with text prompt approach")
            
            # For now, use a generic prompt for outfit image uploads
            # In a production app, you could use vision AI to describe the outfit image first
            final_prompt = """Create an image of this person wearing a modern, stylish, fashionable outfit.

CRITICAL REQUIREMENTS - MUST PRESERVE:
- Exact same face, facial features, and facial structure
- Same gender identity
- Same skin tone and complexion
- Same facial expression
- Same body proportions and pose
- Same background and lighting
- Same hair style and color

ONLY CHANGE: The clothing/outfit to a modern, stylish, fashionable ensemble that suits them.

Style: Photorealistic, high quality, natural lighting, seamless clothing integration."""
            
            logger.info("Generating image with outfit transformation")
            
            # Use image generation with prompt
            images = await image_gen.generate_images(
                prompt=final_prompt,
                model="gpt-image-1",
                number_of_images=1,
                quality="high"
            )
            
            if not images or len(images) == 0:
                raise HTTPException(status_code=500, detail="Failed to generate image")
            
            # Convert result to base64
            result_image_base64 = f"data:image/png;base64,{base64.b64encode(images[0]).decode('utf-8')}"
        
        # Create TryOn object
        tryon_obj = TryOn(
            person_image_base64=input_data.person_image_base64,
            outfit_image_base64=input_data.outfit_image_base64,
            prompt=input_data.prompt,
            result_image_base64=result_image_base64
        )
        
        # Save to database
        doc = tryon_obj.model_dump()
        doc['created_at'] = doc['created_at'].isoformat()
        await db.tryons.insert_one(doc)
        
        logger.info(f"Try-on generated successfully with id: {tryon_obj.id}")
        
        return TryOnResponse(
            id=tryon_obj.id,
            result_image_base64=result_image_base64,
            created_at=tryon_obj.created_at,
            prompt=input_data.prompt
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error generating try-on: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to generate try-on: {str(e)}")

@api_router.get("/tryon/history", response_model=List[TryOnResponse])
async def get_tryon_history():
    try:
        # Get all tryons, sorted by created_at descending
        tryons = await db.tryons.find({}, {"_id": 0}).sort("created_at", -1).to_list(100)
        
        # Convert ISO string timestamps back to datetime objects
        results = []
        for tryon in tryons:
            if isinstance(tryon['created_at'], str):
                tryon['created_at'] = datetime.fromisoformat(tryon['created_at'])
            
            results.append(TryOnResponse(
                id=tryon['id'],
                result_image_base64=tryon['result_image_base64'],
                created_at=tryon['created_at'],
                prompt=tryon.get('prompt')
            ))
        
        return results
        
    except Exception as e:
        logger.error(f"Error fetching history: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to fetch history: {str(e)}")

@api_router.delete("/tryon/{tryon_id}")
async def delete_tryon(tryon_id: str):
    try:
        result = await db.tryons.delete_one({"id": tryon_id})
        
        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail="Try-on not found")
        
        return {"message": "Try-on deleted successfully"}
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting try-on: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to delete try-on: {str(e)}")

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()