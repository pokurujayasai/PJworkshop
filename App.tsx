
import React, { useState, useCallback, useEffect } from 'react';
import { ReviewEntry } from './types';
import { analyzeReview } from './services/geminiService';
import { Icons, SAMPLE_REVIEWS } from './constants';
import ReviewCard from './components/ReviewCard';
import AnalysisChart from './components/AnalysisChart';

const App: React.FC = () => {
  const [reviews, setReviews] = useState<ReviewEntry[]>([]);
  const [inputText, setInputText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const processReview = async (text: string) => {
    const id = Math.random().toString(36).substr(2, 9);
    const newEntry: ReviewEntry = {
      id,
      text,
      timestamp: Date.now(),
      isLoading: true,
    };

    setReviews(prev => [newEntry, ...prev]);

    try {
      const analysis = await analyzeReview(text);
      setReviews(prev => prev.map(r => 
        r.id === id ? { ...r, analysis, isLoading: false } : r
      ));
    } catch (err: any) {
      setReviews(prev => prev.map(r => 
        r.id === id ? { ...r, error: err.message, isLoading: false } : r
      ));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const text = inputText;
    setInputText('');
    await processReview(text);
  };

  const removeReview = (id: string) => {
    setReviews(prev => prev.filter(r => r.id !== id));
  };

  const loadSamples = () => {
    SAMPLE_REVIEWS.forEach((review, index) => {
        setTimeout(() => processReview(review), index * 500);
    });
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Navbar */}
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-200">
              <Icons.Activity />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight leading-none">Sentix</h1>
              <span className="text-[10px] text-indigo-600 font-bold uppercase tracking-widest">AI Sentiment Engine</span>
            </div>
          </div>
          <div className="flex gap-4">
            <button 
                onClick={loadSamples}
                className="text-xs font-semibold text-slate-500 hover:text-indigo-600 transition-colors"
            >
                Load Samples
            </button>
            <a href="#" className="text-xs font-semibold text-slate-500 hover:text-slate-800">Docs</a>
          </div>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Input and Analysis */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
              <h2 className="text-lg font-bold text-slate-800 mb-1">New Analysis</h2>
              <p className="text-xs text-slate-500 mb-4">Classify reviews into positive, negative, or neutral sentiments.</p>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                <textarea
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Paste your product or movie review here..."
                  className="w-full h-32 p-4 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all resize-none"
                />
                <button
                  type="submit"
                  disabled={!inputText.trim() || isProcessing}
                  className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white rounded-xl font-semibold text-sm shadow-lg shadow-indigo-100 flex items-center justify-center gap-2 transition-all transform active:scale-95"
                >
                  <Icons.Plus /> Analyze with Gemini
                </button>
              </form>
            </div>

            <div className="bg-indigo-900 text-white p-6 rounded-2xl shadow-sm overflow-hidden relative">
              <div className="relative z-10">
                <h3 className="text-sm font-semibold opacity-80 mb-2">Platform Power</h3>
                <p className="text-xs leading-relaxed">
                  Sentix uses Gemini 3 Flash to detect subtle linguistic cues, sarcasm, and complex emotional mixtures that traditional models miss.
                </p>
              </div>
              <div className="absolute -bottom-4 -right-4 opacity-10">
                <Icons.Star />
              </div>
            </div>
          </div>

          {/* Right Column: Dashboard & Results */}
          <div className="lg:col-span-8">
            <AnalysisChart reviews={reviews} />

            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                Analysis History
                <span className="text-xs font-normal bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full">
                  {reviews.length} total
                </span>
              </h2>
              <div className="flex gap-2">
                {/* Filter / Sort can go here */}
              </div>
            </div>

            <div className="space-y-4">
              {reviews.length === 0 ? (
                <div className="bg-white border-2 border-dashed border-slate-200 rounded-2xl py-16 text-center">
                  <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
                    <Icons.Activity />
                  </div>
                  <h3 className="text-slate-900 font-semibold">No reviews analyzed yet</h3>
                  <p className="text-slate-500 text-sm max-w-xs mx-auto mt-1">
                    Enter a review in the input field or click "Load Samples" to see the magic happen.
                  </p>
                </div>
              ) : (
                reviews.map(review => (
                  <ReviewCard 
                    key={review.id} 
                    review={review} 
                    onRemove={removeReview} 
                  />
                ))
              )}
            </div>
          </div>

        </div>
      </main>

      {/* Sticky footer for stats on mobile? */}
      <footer className="mt-12 py-8 border-t border-slate-200 text-center">
        <p className="text-slate-400 text-xs">
          Built with React, Tailwind, and Gemini 3 Flash. 
        </p>
      </footer>
    </div>
  );
};

export default App;
