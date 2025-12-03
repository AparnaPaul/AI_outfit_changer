import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Upload, Wand2, Download, ArrowLeft, History, Loader2, Image as ImageIcon, Type } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const TryOnApp = () => {
  const navigate = useNavigate();
  const [personImage, setPersonImage] = useState(null);
  const [personImagePreview, setPersonImagePreview] = useState(null);
  const [outfitMode, setOutfitMode] = useState('upload'); // 'upload' or 'prompt'
  const [outfitImage, setOutfitImage] = useState(null);
  const [outfitImagePreview, setOutfitImagePreview] = useState(null);
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      const response = await axios.get(`${API}/tryon/history`);
      setHistory(response.data);
    } catch (err) {
      console.error('Error loading history:', err);
    }
  };

  const handlePersonImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        setError('File size should be less than 10MB');
        return;
      }
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setPersonImage(reader.result);
        setPersonImagePreview(reader.result);
        setError('');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleOutfitImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        setError('File size should be less than 10MB');
        return;
      }
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setOutfitImage(reader.result);
        setOutfitImagePreview(reader.result);
        setError('');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerate = async () => {
    if (!personImage) {
      setError('Please upload your photo first');
      return;
    }

    if (outfitMode === 'upload' && !outfitImage) {
      setError('Please upload an outfit image');
      return;
    }

    if (outfitMode === 'prompt' && !prompt.trim()) {
      setError('Please describe the outfit you want');
      return;
    }

    setError('');
    setLoading(true);
    setLoadingMessage('Preparing your images...');

    try {
      const payload = {
        person_image_base64: personImage,
        ...(outfitMode === 'upload' 
          ? { outfit_image_base64: outfitImage } 
          : { prompt: prompt.trim() }
        )
      };

      setLoadingMessage('AI is working its magic... This may take 1-2 minutes');
      
      const response = await axios.post(`${API}/tryon/generate`, payload, {
        timeout: 300000 // 5 minutes timeout
      });

      setLoadingMessage('Processing complete!');
      setResult(response.data);
      await loadHistory();
    } catch (err) {
      console.error('Error generating try-on:', err);
      setError(
        err.response?.data?.detail || 
        err.message || 
        'Failed to generate try-on. Please try again.'
      );
    } finally {
      setLoading(false);
      setLoadingMessage('');
    }
  };

  const handleDownload = () => {
    if (!result?.result_image_base64) return;

    const link = document.createElement('a');
    link.href = result.result_image_base64;
    link.download = `outfit-tryon-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleTryAnother = () => {
    setResult(null);
    setPersonImage(null);
    setPersonImagePreview(null);
    setOutfitImage(null);
    setOutfitImagePreview(null);
    setPrompt('');
    setError('');
  };

  const examplePrompts = [
    "Red evening gown with gold accessories",
    "Blue denim jacket with white t-shirt and black jeans",
    "Professional gray suit with blue tie",
    "Floral summer dress",
    "Black leather jacket with ripped jeans",
    "Elegant white wedding dress"
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-blue-900">
      {/* Navigation */}
      <nav className="container mx-auto px-6 py-6">
        <div className="flex items-center justify-between">
          <button
            onClick={() => navigate('/')}
            className="flex items-center space-x-2 text-white hover:text-purple-400 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Home</span>
          </button>
          <button
            onClick={() => setShowHistory(!showHistory)}
            className="flex items-center space-x-2 px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-all"
          >
            <History className="w-5 h-5" />
            <span>History ({history.length})</span>
          </button>
        </div>
      </nav>

      <div className="container mx-auto px-6 py-8">
        {!result ? (
          <div className="max-w-6xl mx-auto">
            <h1 className="text-4xl font-bold text-white text-center mb-4">
              Virtual Try-On Studio
            </h1>
            
            <p className="text-center text-gray-300 mb-8 max-w-2xl mx-auto">
              Upload your photo and choose an outfit. Our AI will change only your clothing while preserving your face, skin tone, expression, and body structure.
            </p>

            {error && (
              <div className="mb-6 p-4 bg-red-500/20 border border-red-500 rounded-lg text-red-200">
                {error}
              </div>
            )}

            <div className="grid md:grid-cols-2 gap-8 mb-8">
              {/* Person Image Upload */}
              <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6">
                <h2 className="text-2xl font-semibold text-white mb-4 flex items-center">
                  <Upload className="w-6 h-6 mr-2" />
                  Upload Your Photo
                </h2>
                <div className="border-2 border-dashed border-purple-400 rounded-xl p-8 text-center hover:border-purple-300 transition-colors">
                  {personImagePreview ? (
                    <div className="relative">
                      <img
                        src={personImagePreview}
                        alt="Person preview"
                        className="max-h-96 mx-auto rounded-lg"
                      />
                      <button
                        onClick={() => {
                          setPersonImage(null);
                          setPersonImagePreview(null);
                        }}
                        className="absolute top-2 right-2 bg-red-500 text-white px-3 py-1 rounded-lg text-sm hover:bg-red-600"
                      >
                        Remove
                      </button>
                    </div>
                  ) : (
                    <label className="cursor-pointer">
                      <div className="flex flex-col items-center">
                        <Upload className="w-12 h-12 text-purple-400 mb-3" />
                        <p className="text-white mb-2">Click to upload or drag and drop</p>
                        <p className="text-gray-400 text-sm">JPG, PNG (Max 10MB)</p>
                      </div>
                      <input
                        type="file"
                        accept="image/jpeg,image/png"
                        onChange={handlePersonImageUpload}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>
              </div>

              {/* Outfit Selection */}
              <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6">
                <h2 className="text-2xl font-semibold text-white mb-4">Choose Outfit Method</h2>
                
                {/* Mode Toggle */}
                <div className="flex space-x-2 mb-6">
                  <button
                    onClick={() => setOutfitMode('upload')}
                    className={`flex-1 py-3 rounded-lg flex items-center justify-center space-x-2 transition-all ${
                      outfitMode === 'upload'
                        ? 'bg-purple-600 text-white'
                        : 'bg-white/10 text-gray-300 hover:bg-white/20'
                    }`}
                  >
                    <ImageIcon className="w-5 h-5" />
                    <span>Upload Image</span>
                  </button>
                  <button
                    onClick={() => setOutfitMode('prompt')}
                    className={`flex-1 py-3 rounded-lg flex items-center justify-center space-x-2 transition-all ${
                      outfitMode === 'prompt'
                        ? 'bg-blue-600 text-white'
                        : 'bg-white/10 text-gray-300 hover:bg-white/20'
                    }`}
                  >
                    <Type className="w-5 h-5" />
                    <span>Describe</span>
                  </button>
                </div>

                {outfitMode === 'upload' ? (
                  <div>
                    <div className="border-2 border-dashed border-blue-400 rounded-xl p-8 text-center hover:border-blue-300 transition-colors">
                      {outfitImagePreview ? (
                        <div className="relative">
                          <img
                            src={outfitImagePreview}
                            alt="Outfit preview"
                            className="max-h-80 mx-auto rounded-lg"
                          />
                          <button
                            onClick={() => {
                              setOutfitImage(null);
                              setOutfitImagePreview(null);
                            }}
                            className="absolute top-2 right-2 bg-red-500 text-white px-3 py-1 rounded-lg text-sm hover:bg-red-600"
                          >
                            Remove
                          </button>
                        </div>
                      ) : (
                        <label className="cursor-pointer">
                          <div className="flex flex-col items-center">
                            <ImageIcon className="w-12 h-12 text-blue-400 mb-3" />
                            <p className="text-white mb-2">Upload outfit image</p>
                            <p className="text-gray-400 text-sm">JPG, PNG (Max 10MB)</p>
                          </div>
                          <input
                            type="file"
                            accept="image/jpeg,image/png"
                            onChange={handleOutfitImageUpload}
                            className="hidden"
                          />
                        </label>
                      )}
                    </div>
                    <p className="text-gray-400 text-xs mt-2 text-center">
                      Note: AI will generate a stylish outfit for you. For specific outfits, use the "Describe" option for best results.
                    </p>
                  </div>
                ) : (
                  <div>
                    <textarea
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                      placeholder="Describe the outfit you want to try on...\ne.g., 'Red evening gown with gold accessories'"
                      className="w-full h-32 bg-white/10 border border-blue-400 rounded-xl p-4 text-white placeholder-gray-400 resize-none focus:outline-none focus:border-blue-300 mb-4"
                    />
                    <div>
                      <p className="text-gray-300 text-sm mb-2">Example prompts:</p>
                      <div className="flex flex-wrap gap-2">
                        {examplePrompts.map((example, idx) => (
                          <button
                            key={idx}
                            onClick={() => setPrompt(example)}
                            className="text-xs bg-white/10 hover:bg-white/20 text-gray-300 px-3 py-1 rounded-full transition-all"
                          >
                            {example}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Generate Button */}
            <div className="text-center">
              <button
                onClick={handleGenerate}
                disabled={loading}
                className="px-12 py-4 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white text-lg font-semibold rounded-full transition-all duration-300 transform hover:scale-105 shadow-2xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2 mx-auto"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-6 h-6 animate-spin" />
                    <span>Generating...</span>
                  </>
                ) : (
                  <>
                    <Wand2 className="w-6 h-6" />
                    <span>Generate Try-On</span>
                  </>
                )}
              </button>
              {loadingMessage && (
                <p className="text-purple-300 mt-4 animate-pulse">{loadingMessage}</p>
              )}
            </div>
          </div>
        ) : (
          /* Results View */
          <div className="max-w-6xl mx-auto">
            <h1 className="text-4xl font-bold text-white text-center mb-8">
              Your Virtual Try-On Result
            </h1>

            <div className="grid md:grid-cols-2 gap-8 mb-8">
              {/* Original */}
              <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6">
                <h3 className="text-xl font-semibold text-white mb-4">Original</h3>
                <img
                  src={personImagePreview}
                  alt="Original"
                  className="w-full h-auto rounded-lg"
                />
              </div>

              {/* Result */}
              <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6">
                <h3 className="text-xl font-semibold text-white mb-4">AI Generated</h3>
                <img
                  src={result.result_image_base64}
                  alt="AI Generated"
                  className="w-full h-auto rounded-lg"
                />
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-center space-x-4">
              <button
                onClick={handleDownload}
                className="px-8 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg flex items-center space-x-2 transition-all"
              >
                <Download className="w-5 h-5" />
                <span>Download Result</span>
              </button>
              <button
                onClick={handleTryAnother}
                className="px-8 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg flex items-center space-x-2 transition-all"
              >
                <Wand2 className="w-5 h-5" />
                <span>Try Another Outfit</span>
              </button>
            </div>
          </div>
        )}

        {/* History Sidebar */}
        {showHistory && (
          <div className="fixed inset-y-0 right-0 w-96 bg-gray-900/95 backdrop-blur-lg shadow-2xl p-6 overflow-y-auto z-50">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-white">History</h2>
              <button
                onClick={() => setShowHistory(false)}
                className="text-gray-400 hover:text-white"
              >
                ✕
              </button>
            </div>
            <div className="space-y-4">
              {history.length === 0 ? (
                <p className="text-gray-400 text-center">No history yet</p>
              ) : (
                history.map((item) => (
                  <div key={item.id} className="bg-white/10 rounded-lg p-3 cursor-pointer hover:bg-white/20 transition-all"
                    onClick={() => {
                      setResult(item);
                      setShowHistory(false);
                    }}
                  >
                    <img
                      src={item.result_image_base64}
                      alt="History item"
                      className="w-full h-48 object-cover rounded-lg mb-2"
                    />
                    <p className="text-gray-300 text-sm">
                      {new Date(item.created_at).toLocaleString()}
                    </p>
                    {item.prompt && (
                      <p className="text-gray-400 text-xs mt-1 truncate">{item.prompt}</p>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TryOnApp;