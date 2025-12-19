
import React from 'react';
import { ReviewEntry } from '../types';
import { SENTIMENT_COLORS, Icons } from '../constants';

interface Props {
  review: ReviewEntry;
  onRemove: (id: string) => void;
}

const ReviewCard: React.FC<Props> = ({ review, onRemove }) => {
  const getSentimentStyles = (sentiment: string) => {
    switch (sentiment) {
      case 'POSITIVE': return 'bg-emerald-50 text-emerald-700 border-emerald-100';
      case 'NEGATIVE': return 'bg-red-50 text-red-700 border-red-100';
      default: return 'bg-slate-50 text-slate-700 border-slate-100';
    }
  };

  return (
    <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm transition-all hover:shadow-md mb-4 group relative">
      <button 
        onClick={() => onRemove(review.id)}
        className="absolute top-4 right-4 text-slate-400 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
      >
        <Icons.Trash />
      </button>

      <div className="flex flex-col gap-3">
        <p className="text-slate-800 text-sm leading-relaxed pr-8">
          "{review.text}"
        </p>

        {review.isLoading ? (
          <div className="flex items-center gap-2 text-indigo-500 text-xs font-medium animate-pulse">
            <div className="w-2 h-2 rounded-full bg-indigo-500"></div>
            Analyzing with Gemini AI...
          </div>
        ) : review.analysis ? (
          <div className="space-y-3">
            <div className="flex items-center flex-wrap gap-2">
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${getSentimentStyles(review.analysis.sentiment)}`}>
                {review.analysis.sentiment}
              </span>
              <span className="text-[10px] text-slate-500 font-medium">
                {(review.analysis.confidence * 100).toFixed(0)}% confidence
              </span>
              <div className="flex gap-1">
                {review.analysis.keywords.slice(0, 3).map((kw, i) => (
                  <span key={i} className="px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded-full text-[10px] font-medium">
                    #{kw}
                  </span>
                ))}
              </div>
            </div>
            
            <p className="text-xs text-slate-500 italic border-l-2 border-slate-200 pl-3">
              {review.analysis.explanation}
            </p>

            <div className="grid grid-cols-4 gap-2 pt-1 border-t border-slate-50">
                {Object.entries(review.analysis.emotions).map(([name, val]) => (
                    <div key={name} className="flex flex-col">
                        <span className="text-[9px] uppercase text-slate-400 mb-1">{name}</span>
                        <div className="h-1 bg-slate-100 rounded-full overflow-hidden">
                            <div 
                                className="h-full bg-indigo-400 rounded-full" 
                                // Fix: Explicitly cast val to number to resolve arithmetic operation type error
                                style={{ width: `${(val as number) * 100}%` }}
                            />
                        </div>
                    </div>
                ))}
            </div>
          </div>
        ) : review.error ? (
          <div className="text-red-500 text-xs flex items-center gap-1">
            <Icons.AlertCircle /> {review.error}
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default ReviewCard;
