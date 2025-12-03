import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, Upload, Wand2, Download, Image as ImageIcon } from 'lucide-react';

const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-blue-900">
      {/* Navigation */}
      <nav className="container mx-auto px-6 py-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-8 h-8 text-purple-400" />
            <span className="text-2xl font-bold text-white">AI Outfit Changer</span>
          </div>
          <button
            onClick={() => navigate('/app')}
            className="px-6 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-all duration-300 transform hover:scale-105"
          >
            Try Now
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="container mx-auto px-6 py-20">
        <div className="text-center max-w-4xl mx-auto">
          <h1 className="text-5xl md:text-6xl font-bold text-white mb-6">
            Transform Your Look with
            <span className="bg-gradient-to-r from-purple-400 to-blue-400 text-transparent bg-clip-text"> AI Magic</span>
          </h1>
          <p className="text-xl text-gray-300 mb-10">
            Try on any outfit virtually using cutting-edge AI. Upload your photo and either select an outfit or describe your dream look.
          </p>
          <button
            onClick={() => navigate('/app')}
            className="px-10 py-4 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white text-lg font-semibold rounded-full transition-all duration-300 transform hover:scale-105 shadow-2xl"
          >
            Upload Photo to Start
          </button>
        </div>
      </section>

      {/* Showcase Section */}
      <section className="container mx-auto px-6 py-20">
        <h2 className="text-4xl font-bold text-center text-white mb-16">See the Magic in Action</h2>
        <div className="grid md:grid-cols-3 gap-6">
          <div className="group relative overflow-hidden rounded-2xl transform transition-all duration-300 hover:scale-105">
            <img 
              src="https://images.unsplash.com/photo-1733324961705-97bd6cd7f4ba" 
              alt="Fashion showcase 1"
              className="w-full h-80 object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-purple-900/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          </div>
          <div className="group relative overflow-hidden rounded-2xl transform transition-all duration-300 hover:scale-105">
            <img 
              src="https://images.unsplash.com/photo-1733322992706-1210ca79f4df" 
              alt="Fashion showcase 2"
              className="w-full h-80 object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-blue-900/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          </div>
          <div className="group relative overflow-hidden rounded-2xl transform transition-all duration-300 hover:scale-105">
            <img 
              src="https://images.unsplash.com/photo-1733322987002-2d20ff6a527a" 
              alt="Fashion showcase 3"
              className="w-full h-80 object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-purple-900/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="container mx-auto px-6 py-20">
        <h2 className="text-4xl font-bold text-center text-white mb-16">How It Works</h2>
        <div className="grid md:grid-cols-3 gap-8">
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 text-center transform transition-all duration-300 hover:scale-105">
            <div className="w-16 h-16 bg-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <Upload className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-2xl font-semibold text-white mb-3">1. Upload Your Photo</h3>
            <p className="text-gray-300">
              Upload a full-body photo in standing position for best results
            </p>
          </div>
          
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 text-center transform transition-all duration-300 hover:scale-105">
            <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <Wand2 className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-2xl font-semibold text-white mb-3">2. Choose Your Outfit</h3>
            <p className="text-gray-300">
              Upload an outfit image or describe your desired look with text
            </p>
          </div>
          
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 text-center transform transition-all duration-300 hover:scale-105">
            <div className="w-16 h-16 bg-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <Download className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-2xl font-semibold text-white mb-3">3. Get Your Result</h3>
            <p className="text-gray-300">
              AI generates your photo with the new outfit in seconds
            </p>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="container mx-auto px-6 py-20">
        <h2 className="text-4xl font-bold text-center text-white mb-16">Features</h2>
        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          <div className="flex items-start space-x-4">
            <div className="w-12 h-12 bg-purple-600 rounded-lg flex items-center justify-center flex-shrink-0">
              <ImageIcon className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-semibold text-white mb-2">Side-by-Side Comparison</h3>
              <p className="text-gray-300">View your original and transformed photos together</p>
            </div>
          </div>
          
          <div className="flex items-start space-x-4">
            <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
              <Download className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-semibold text-white mb-2">High-Quality Downloads</h3>
              <p className="text-gray-300">Download your results in high resolution</p>
            </div>
          </div>
          
          <div className="flex items-start space-x-4">
            <div className="w-12 h-12 bg-purple-600 rounded-lg flex items-center justify-center flex-shrink-0">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-semibold text-white mb-2">AI-Powered Accuracy</h3>
              <p className="text-gray-300">Advanced AI preserves your pose, face, and body structure</p>
            </div>
          </div>
          
          <div className="flex items-start space-x-4">
            <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
              <Wand2 className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-semibold text-white mb-2">History Gallery</h3>
              <p className="text-gray-300">Keep track of all your virtual try-ons</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-6 py-20">
        <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-3xl p-12 text-center">
          <h2 className="text-4xl font-bold text-white mb-4">Ready to Transform Your Look?</h2>
          <p className="text-xl text-white/90 mb-8">Start your virtual fashion journey today</p>
          <button
            onClick={() => navigate('/app')}
            className="px-10 py-4 bg-white text-purple-600 text-lg font-semibold rounded-full transition-all duration-300 transform hover:scale-105 shadow-2xl hover:bg-gray-100"
          >
            Get Started Now
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="container mx-auto px-6 py-8 border-t border-white/10">
        <p className="text-center text-gray-400">© 2025 AI Outfit Changer. Powered by advanced AI technology.</p>
      </footer>
    </div>
  );
};

export default LandingPage;