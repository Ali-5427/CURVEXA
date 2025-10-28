
import React, { useState, useCallback, useEffect } from 'react';
import type { Course, CourseGenerationParams, AppView, Quiz as QuizType } from './types';
import { generateCourse, generateMermaidCode } from './services/geminiService';
import CourseGenerator from './components/course/CourseGenerator';
import GenerationProgress from './components/course/GenerationProgress';
import CourseViewer from './components/course/CourseViewer';
import Quiz from './components/quiz/Quiz';
import ChatAssistant from './components/chat/ChatAssistant';
import Header from './components/ui/Header';
import { Toaster, toast } from 'react-hot-toast';

const App: React.FC = () => {
  const [view, setView] = useState<AppView>('generator');
  const [generatedCourse, setGeneratedCourse] = useState<Course | null>(null);
  const [currentQuiz, setCurrentQuiz] = useState<QuizType | null>(null);
  const [progress, setProgress] = useState(0);
  const [progressMessage, setProgressMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  
  useEffect(() => {
    // @ts-ignore
    if (window.mermaid) {
      // @ts-ignore
      window.mermaid.initialize({ startOnLoad: false, theme: 'default' });
    }
  }, []);

  const handleCourseGeneration = useCallback(async (params: CourseGenerationParams) => {
    setView('progress');
    setIsGenerating(true);
    setError(null);
    setProgress(0);
    setProgressMessage('Initializing course generation...');

    try {
      const updateProgress = (p: number, m: string) => {
        setProgress(p);
        setProgressMessage(m);
      };

      updateProgress(5, 'Warming up the AI engines...');
      
      const courseData = await generateCourse(params, updateProgress);
      
      updateProgress(90, 'Generating diagrams...');
      for (const module of courseData.modules) {
        for (const lesson of module.lessons) {
          if (lesson.visual) {
            if (lesson.visual.type === 'diagram' && lesson.visual.prompt) {
              const mermaidCode = await generateMermaidCode(lesson.visual.prompt);
              lesson.visual.content = mermaidCode;
            }
          }
        }
      }
      
      setGeneratedCourse(courseData);
      
      updateProgress(100, 'Your course is ready!');
      toast.success('Course generated successfully!');
      setTimeout(() => {
        setView('viewer');
        setIsGenerating(false);
      }, 1500);

    } catch (err) {
      console.error(err);
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred during course generation.';
      setError(errorMessage);
      toast.error(errorMessage);
      setIsGenerating(false);
    }
  }, []);

  const handleStartQuiz = (quiz: QuizType) => {
    setCurrentQuiz(quiz);
    setView('quiz');
  };

  const handleQuizComplete = () => {
    setCurrentQuiz(null);
    setView('viewer');
  };

  const resetToGenerator = () => {
    setView('generator');
    setGeneratedCourse(null);
    setCurrentQuiz(null);
    setError(null);
    setProgress(0);
  };
  
  const renderContent = () => {
    switch (view) {
      case 'generator':
        return <CourseGenerator onGenerate={handleCourseGeneration} isGenerating={isGenerating} />;
      case 'progress':
        return <GenerationProgress progress={progress} message={progressMessage} error={error} onBack={resetToGenerator} />;
      case 'viewer':
        return generatedCourse ? <CourseViewer course={generatedCourse} onStartQuiz={handleStartQuiz} /> : <p>No course generated.</p>;
      case 'quiz':
        return currentQuiz ? <Quiz quiz={currentQuiz} onComplete={handleQuizComplete} /> : <p>No quiz selected.</p>;
      default:
        return <CourseGenerator onGenerate={handleCourseGeneration} isGenerating={isGenerating} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-gray-100 font-sans">
      <Toaster position="top-center" reverseOrder={false} />
      <Header onLogoClick={resetToGenerator} />
      <main className="p-4 md:p-8">
        {renderContent()}
      </main>
      {view === 'viewer' && generatedCourse && <ChatAssistant lessonContext={generatedCourse.modules[0].lessons[0]} />}
    </div>
  );
};

export default App;
