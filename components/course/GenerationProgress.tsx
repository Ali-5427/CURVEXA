
import React from 'react';
import Card from '../ui/Card';
import { RefreshCw, ArrowLeft } from 'lucide-react';

interface GenerationProgressProps {
  progress: number;
  message: string;
  error: string | null;
  onBack: () => void;
}

const statusCheckpoints = [
  { percent: 10, text: "Course structure generation" },
  { percent: 30, text: "Content creation" },
  { percent: 60, text: "Visual analysis & prompt refinement" },
  { percent: 80, text: "Quiz creation & video curation" },
  { percent: 95, text: "Final assembly" },
  { percent: 100, text: "Course ready!" },
];

const GenerationProgress: React.FC<GenerationProgressProps> = ({ progress, message, error, onBack }) => {
  return (
    <div className="max-w-3xl mx-auto text-center">
      <Card>
        {!error ? (
          <>
            <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-4">
              {progress < 100 ? 'Building Your Course...' : 'Generation Complete!'}
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-8">{message}</p>
            
            <div className="relative w-full h-4 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden mb-2">
              <div
                className="absolute top-0 left-0 h-full bg-gradient-to-r from-blue-500 to-indigo-500 transition-all duration-500"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
            <p className="font-semibold text-lg text-blue-600 dark:text-blue-400 mb-8">{`${Math.round(progress)}%`}</p>

            <div className="text-left space-y-2">
                {statusCheckpoints.map(checkpoint => (
                    <div key={checkpoint.percent} className={`flex items-center space-x-3 transition-opacity duration-500 ${progress >= checkpoint.percent ? 'opacity-100' : 'opacity-40'}`}>
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center ${progress >= checkpoint.percent ? 'bg-blue-600' : 'bg-gray-400 dark:bg-gray-600'}`}>
                            {progress >= checkpoint.percent ? 
                                <span className="text-white font-bold text-sm">✓</span> : 
                                <div className="w-2 h-2 bg-white rounded-full"></div>
                            }
                        </div>
                        <span className={`font-medium ${progress >= checkpoint.percent ? 'text-gray-800 dark:text-gray-200' : 'text-gray-500'}`}>{checkpoint.text}</span>
                    </div>
                ))}
            </div>

          </>
        ) : (
          <>
            <h2 className="text-3xl font-bold text-red-600 mb-4">Generation Failed</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">An error occurred while generating your course:</p>
            <div className="bg-red-100 dark:bg-red-900/20 border border-red-200 dark:border-red-500/30 text-red-700 dark:text-red-300 px-4 py-3 rounded-lg text-left mb-8">
              <p>{error}</p>
            </div>
            <button
              onClick={onBack}
              className="flex items-center justify-center mx-auto space-x-2 bg-blue-600 text-white font-bold py-3 px-6 rounded-lg hover:bg-blue-700 transition-colors"
            >
              <ArrowLeft size={20} />
              <span>Try Again</span>
            </button>
          </>
        )}
      </Card>
    </div>
  );
};

export default GenerationProgress;
