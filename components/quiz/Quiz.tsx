
import React, { useState } from 'react';
import type { Quiz as QuizType, Question } from '../../types';
import { Check, X } from 'lucide-react';

interface QuizProps {
  quiz: QuizType;
  onComplete: () => void;
}

const Quiz: React.FC<QuizProps> = ({ quiz, onComplete }) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<(string | null)[]>(new Array(quiz.questions.length).fill(null));
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);

  const currentQuestion = quiz.questions[currentQuestionIndex];

  const handleAnswer = (answer: string) => {
    if (submitted) return;
    const newAnswers = [...answers];
    newAnswers[currentQuestionIndex] = answer;
    setAnswers(newAnswers);
  };

  const handleSubmit = () => {
    let newScore = 0;
    quiz.questions.forEach((q, index) => {
      if (answers[index]?.toLowerCase() === q.correct_answer.toLowerCase()) {
        newScore += q.points;
      }
    });
    setScore(newScore);
    setSubmitted(true);
  };

  const totalPoints = quiz.questions.reduce((sum, q) => sum + q.points, 0);

  if (submitted) {
    return (
      <div className="max-w-4xl mx-auto bg-white dark:bg-gray-800 p-8 rounded-xl shadow-lg">
        <h1 className="text-3xl font-bold text-center mb-2">Quiz Results</h1>
        <h2 className="text-xl text-center text-gray-600 dark:text-gray-400 mb-6">{quiz.title}</h2>
        <div className="text-center bg-blue-50 dark:bg-blue-900/50 p-6 rounded-lg mb-8">
          <p className="text-lg">Your Score:</p>
          <p className="text-5xl font-bold text-blue-600 dark:text-blue-400">{score} / {totalPoints}</p>
          <p className="text-2xl font-semibold mt-2">{((score / totalPoints) * 100).toFixed(0)}%</p>
        </div>

        <div>
          <h3 className="text-2xl font-bold mb-4">Review Answers</h3>
          {quiz.questions.map((q, index) => {
            const isCorrect = answers[index]?.toLowerCase() === q.correct_answer.toLowerCase();
            return (
              <div key={index} className={`p-4 rounded-lg mb-4 ${isCorrect ? 'bg-green-50 dark:bg-green-900/50 border-l-4 border-green-500' : 'bg-red-50 dark:bg-red-900/50 border-l-4 border-red-500'}`}>
                <p className="font-semibold">{q.question_number}. {q.question_text}</p>
                <p className="mt-2 text-sm">Your answer: <span className="font-bold">{answers[index] || 'Not answered'}</span></p>
                {!isCorrect && <p className="text-sm">Correct answer: <span className="font-bold">{q.correct_answer}</span></p>}
                <div className="mt-2 p-2 bg-gray-100 dark:bg-gray-700 rounded text-sm">
                  <p><strong className="text-gray-800 dark:text-gray-200">Explanation:</strong> {q.explanation}</p>
                </div>
              </div>
            );
          })}
        </div>

        <button onClick={onComplete} className="mt-8 w-full bg-blue-600 text-white font-bold py-3 rounded-lg hover:bg-blue-700 transition">
          Back to Course
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto bg-white dark:bg-gray-800 p-8 rounded-xl shadow-lg">
      <h1 className="text-2xl font-bold mb-1">{quiz.title}</h1>
      <p className="text-gray-600 dark:text-gray-400 mb-6">{`Question ${currentQuestionIndex + 1} of ${quiz.questions.length}`}</p>
      
      <div className="h-2 w-full bg-gray-200 dark:bg-gray-700 rounded-full mb-8">
        <div className="h-2 bg-blue-600 rounded-full transition-all" style={{ width: `${((currentQuestionIndex + 1) / quiz.questions.length) * 100}%` }}></div>
      </div>

      <div>
        <h2 className="text-xl font-semibold mb-6">{currentQuestion.question_text}</h2>
        
        {currentQuestion.type === 'mcq' && (
          <div className="space-y-3">
            {currentQuestion.options?.map((option, index) => (
              <button
                key={index}
                onClick={() => handleAnswer(option)}
                className={`w-full text-left p-4 border-2 rounded-lg transition ${
                  answers[currentQuestionIndex] === option
                    ? 'bg-blue-100 dark:bg-blue-900 border-blue-500'
                    : 'bg-white dark:bg-gray-700 border-gray-200 dark:border-gray-600 hover:border-blue-300 dark:hover:border-blue-700'
                }`}
              >
                {option}
              </button>
            ))}
          </div>
        )}

        {currentQuestion.type === 'true_false' && (
          <div className="flex gap-4">
            <button onClick={() => handleAnswer('True')} className={`w-full p-4 border-2 rounded-lg transition ${answers[currentQuestionIndex] === 'True' ? 'bg-blue-100 dark:bg-blue-900 border-blue-500' : 'bg-white dark:bg-gray-700 hover:border-blue-300 dark:hover:border-blue-700'}`}>True</button>
            <button onClick={() => handleAnswer('False')} className={`w-full p-4 border-2 rounded-lg transition ${answers[currentQuestionIndex] === 'False' ? 'bg-blue-100 dark:bg-blue-900 border-blue-500' : 'bg-white dark:bg-gray-700 hover:border-blue-300 dark:hover:border-blue-700'}`}>False</button>
          </div>
        )}

        {currentQuestion.type === 'short_answer' && (
          <textarea
            value={answers[currentQuestionIndex] || ''}
            onChange={(e) => handleAnswer(e.target.value)}
            rows={4}
            className="w-full p-4 border-2 rounded-lg bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600 focus:ring-blue-500 focus:border-blue-500"
            placeholder="Type your answer here..."
          />
        )}
      </div>

      <div className="mt-8 flex justify-between">
        <button
          onClick={() => setCurrentQuestionIndex(currentQuestionIndex - 1)}
          disabled={currentQuestionIndex === 0}
          className="px-6 py-2 bg-gray-200 dark:bg-gray-700 rounded-lg disabled:opacity-50"
        >
          Previous
        </button>
        {currentQuestionIndex < quiz.questions.length - 1 ? (
          <button
            onClick={() => setCurrentQuestionIndex(currentQuestionIndex + 1)}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Next
          </button>
        ) : (
          <button
            onClick={handleSubmit}
            className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
          >
            Submit Quiz
          </button>
        )}
      </div>
    </div>
  );
};

export default Quiz;
