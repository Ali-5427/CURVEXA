
import React, { useState } from 'react';
import type { CourseGenerationParams } from '../../types';
import Card from '../ui/Card';
import { BookCopy, SlidersHorizontal, ChevronDown, Check } from 'lucide-react';

interface CourseGeneratorProps {
  onGenerate: (params: CourseGenerationParams) => void;
  isGenerating: boolean;
}

const CourseGenerator: React.FC<CourseGeneratorProps> = ({ onGenerate, isGenerating }) => {
  const [topic, setTopic] = useState('');
  const [moduleCount, setModuleCount] = useState(4);
  const [lessonsPerModule, setLessonsPerModule] = useState(3);
  const [difficulty, setDifficulty] = useState<'Beginner' | 'Intermediate' | 'Advanced'>('Beginner');
  const [tone, setTone] = useState<'Formal' | 'Conversational' | 'Academic'>('Conversational');
  const [includeImages, setIncludeImages] = useState(true);
  const [includeVideos, setIncludeVideos] = useState(true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (topic.trim() === '') {
      alert('Please enter a course topic.');
      return;
    }
    onGenerate({ 
        topic, 
        moduleCount, 
        lessonsPerModule, 
        difficulty, 
        tone,
        includeImages,
        includeVideos
    });
  };

  const OptionButton = <T,>({ value, selectedValue, setSelectedValue, children }: { value: T, selectedValue: T, setSelectedValue: React.Dispatch<React.SetStateAction<T>>, children: React.ReactNode }) => (
    <button
      type="button"
      onClick={() => setSelectedValue(value)}
      className={`px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200 flex items-center space-x-2 ${
        selectedValue === value
          ? 'bg-blue-600 text-white shadow-md'
          : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-600'
      }`}
    >
      {selectedValue === value && <Check size={16} />}
      <span>{children}</span>
    </button>
  );

  return (
    <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
            <h1 className="text-4xl md:text-5xl font-extrabold text-gray-800 dark:text-white">Create Your Course with AI</h1>
            <p className="mt-4 text-lg text-gray-600 dark:text-gray-400">
                Just provide a topic and let CoursePilot build a comprehensive, engaging online course for you in minutes.
            </p>
        </div>
        <Card>
            <form onSubmit={handleSubmit} className="space-y-8">
            <div className="space-y-4">
                <label htmlFor="topic" className="block text-xl font-semibold text-gray-800 dark:text-gray-100">
                What course do you want to create?
                </label>
                <div className="relative">
                    <BookCopy className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                        id="topic"
                        type="text"
                        value={topic}
                        onChange={(e) => setTopic(e.target.value)}
                        placeholder="e.g., 'Introduction to Quantum Computing'"
                        className="w-full pl-12 pr-4 py-4 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white border-2 border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                    />
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                    <label className="block text-lg font-semibold text-gray-800 dark:text-gray-100">Course Structure</label>
                    <div className="space-y-4">
                        <div>
                            <label htmlFor="modules" className="text-sm font-medium text-gray-600 dark:text-gray-300">Number of Modules: {moduleCount}</label>
                            <input id="modules" type="range" min="2" max="10" value={moduleCount} onChange={(e) => setModuleCount(Number(e.target.value))} className="w-full h-2 bg-gray-200 dark:bg-gray-600 rounded-lg appearance-none cursor-pointer accent-blue-600" />
                        </div>
                        <div>
                            <label htmlFor="lessons" className="text-sm font-medium text-gray-600 dark:text-gray-300">Lessons per Module: {lessonsPerModule}</label>
                            <input id="lessons" type="range" min="2" max="6" value={lessonsPerModule} onChange={(e) => setLessonsPerModule(Number(e.target.value))} className="w-full h-2 bg-gray-200 dark:bg-gray-600 rounded-lg appearance-none cursor-pointer accent-blue-600" />
                        </div>
                    </div>
                </div>

                <div className="space-y-4">
                    <label className="block text-lg font-semibold text-gray-800 dark:text-gray-100">Content Style</label>
                    <div className="space-y-4">
                         <div>
                            <label className="text-sm font-medium text-gray-600 dark:text-gray-300">Difficulty</label>
                            <div className="flex space-x-2 mt-2">
                                {/* FIX: Added children to OptionButton components to satisfy the component's prop requirements. */}
                                <OptionButton value="Beginner" selectedValue={difficulty} setSelectedValue={setDifficulty}>Beginner</OptionButton>
                                <OptionButton value="Intermediate" selectedValue={difficulty} setSelectedValue={setDifficulty}>Intermediate</OptionButton>
                                <OptionButton value="Advanced" selectedValue={difficulty} setSelectedValue={setDifficulty}>Advanced</OptionButton>
                            </div>
                        </div>
                        <div>
                            <label className="text-sm font-medium text-gray-600 dark:text-gray-300">Tone</label>
                            <div className="flex space-x-2 mt-2">
                                {/* FIX: Added children to OptionButton components to satisfy the component's prop requirements. */}
                                <OptionButton value="Conversational" selectedValue={tone} setSelectedValue={setTone}>Conversational</OptionButton>
                                <OptionButton value="Formal" selectedValue={tone} setSelectedValue={setTone}>Formal</OptionButton>
                                <OptionButton value="Academic" selectedValue={tone} setSelectedValue={setTone}>Academic</OptionButton>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            
            <div className="flex items-center justify-center space-x-8 pt-4">
                <label className="flex items-center space-x-2 cursor-pointer">
                    <input type="checkbox" checked={includeImages} onChange={e => setIncludeImages(e.target.checked)} className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                    <span className="text-gray-700 dark:text-gray-300">Include AI Images</span>
                </label>
                <label className="flex items-center space-x-2 cursor-pointer">
                    <input type="checkbox" checked={includeVideos} onChange={e => setIncludeVideos(e.target.checked)} className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                    <span className="text-gray-700 dark:text-gray-300">Include YouTube Videos</span>
                </label>
            </div>


            <div className="pt-6">
                <button
                    type="submit"
                    disabled={isGenerating}
                    className="w-full flex items-center justify-center space-x-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold py-4 px-6 rounded-lg shadow-lg hover:shadow-xl hover:from-blue-700 hover:to-indigo-700 transform hover:-translate-y-1 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-lg"
                >
                {isGenerating && (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                )}
                <span>{isGenerating ? 'Generating Your Course...' : 'Generate Course'}</span>
                </button>
            </div>
            </form>
        </Card>
    </div>
  );
};

export default CourseGenerator;
