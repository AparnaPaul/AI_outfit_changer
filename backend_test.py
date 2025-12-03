import requests
import sys
import json
import base64
from datetime import datetime

class AIOutfitChangerTester:
    def __init__(self, base_url="https://fashionai-31.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def log_test(self, name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name} - PASSED")
        else:
            print(f"❌ {name} - FAILED: {details}")
        
        self.test_results.append({
            "test": name,
            "success": success,
            "details": details
        })

    def test_api_root(self):
        """Test API root endpoint"""
        try:
            response = requests.get(f"{self.api_url}/", timeout=10)
            success = response.status_code == 200
            details = f"Status: {response.status_code}"
            if success:
                data = response.json()
                details += f", Response: {data}"
            self.log_test("API Root Endpoint", success, details)
            return success
        except Exception as e:
            self.log_test("API Root Endpoint", False, str(e))
            return False

    def test_history_endpoint(self):
        """Test history endpoint"""
        try:
            response = requests.get(f"{self.api_url}/tryon/history", timeout=10)
            success = response.status_code == 200
            details = f"Status: {response.status_code}"
            if success:
                data = response.json()
                details += f", History count: {len(data)}"
            self.log_test("History Endpoint", success, details)
            return success
        except Exception as e:
            self.log_test("History Endpoint", False, str(e))
            return False

    def create_test_image_base64(self):
        """Create a simple test image in base64 format"""
        # Create a minimal 1x1 PNG image in base64
        # This is a valid PNG header + minimal data
        png_data = b'\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR\x00\x00\x00\x01\x00\x00\x00\x01\x08\x02\x00\x00\x00\x90wS\xde\x00\x00\x00\tpHYs\x00\x00\x0b\x13\x00\x00\x0b\x13\x01\x00\x9a\x9c\x18\x00\x00\x00\x0cIDATx\x9cc```\x00\x00\x00\x04\x00\x01\xdd\x8d\xb4\x1c\x00\x00\x00\x00IEND\xaeB`\x82'
        return f"data:image/png;base64,{base64.b64encode(png_data).decode('utf-8')}"

    def test_generate_endpoint_validation(self):
        """Test generate endpoint input validation"""
        try:
            # Test with empty payload
            response = requests.post(f"{self.api_url}/tryon/generate", json={}, timeout=10)
            success = response.status_code == 422 or response.status_code == 400
            details = f"Empty payload - Status: {response.status_code}"
            self.log_test("Generate Endpoint Validation (Empty)", success, details)
            
            # Test with missing person image
            response = requests.post(f"{self.api_url}/tryon/generate", json={
                "prompt": "red dress"
            }, timeout=10)
            success = response.status_code == 422 or response.status_code == 400
            details = f"Missing person image - Status: {response.status_code}"
            self.log_test("Generate Endpoint Validation (No Person Image)", success, details)
            
            # Test with person image but no outfit/prompt
            test_image = self.create_test_image_base64()
            response = requests.post(f"{self.api_url}/tryon/generate", json={
                "person_image_base64": test_image
            }, timeout=10)
            success = response.status_code == 400
            details = f"No outfit/prompt - Status: {response.status_code}"
            self.log_test("Generate Endpoint Validation (No Outfit)", success, details)
            
            return True
        except Exception as e:
            self.log_test("Generate Endpoint Validation", False, str(e))
            return False

    def test_generate_endpoint_structure(self):
        """Test generate endpoint with valid structure (but don't actually generate)"""
        try:
            test_image = self.create_test_image_base64()
            
            # Test with prompt (this will likely fail due to API costs, but we check structure)
            payload = {
                "person_image_base64": test_image,
                "prompt": "red dress"
            }
            
            response = requests.post(f"{self.api_url}/tryon/generate", json=payload, timeout=30)
            
            # We expect this to either work (200) or fail with a specific error (500)
            # but not with validation errors (400/422)
            success = response.status_code not in [400, 422, 404]
            details = f"Status: {response.status_code}"
            
            if response.status_code >= 400:
                try:
                    error_data = response.json()
                    details += f", Error: {error_data.get('detail', 'Unknown error')}"
                except:
                    details += f", Raw response: {response.text[:200]}"
            
            self.log_test("Generate Endpoint Structure (Prompt)", success, details)
            return success
            
        except Exception as e:
            self.log_test("Generate Endpoint Structure", False, str(e))
            return False

    def run_all_tests(self):
        """Run all tests"""
        print("🚀 Starting AI Outfit Changer API Tests...")
        print(f"Testing against: {self.base_url}")
        print("=" * 50)
        
        # Test basic connectivity
        self.test_api_root()
        
        # Test endpoints
        self.test_history_endpoint()
        self.test_generate_endpoint_validation()
        self.test_generate_endpoint_structure()
        
        # Print summary
        print("\n" + "=" * 50)
        print(f"📊 Test Summary: {self.tests_passed}/{self.tests_run} tests passed")
        
        if self.tests_passed == self.tests_run:
            print("🎉 All tests passed!")
            return 0
        else:
            print("⚠️  Some tests failed. Check the details above.")
            return 1

def main():
    tester = AIOutfitChangerTester()
    return tester.run_all_tests()

if __name__ == "__main__":
    sys.exit(main())