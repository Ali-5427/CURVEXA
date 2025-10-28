
import React, { useState, useEffect } from 'react';
import type { Course, Module as ModuleType, Quiz as QuizType } from '../../types';
import MermaidDiagram from './MermaidDiagram';
import { ChevronDown, ChevronRight, CheckCircle, Video, Edit, Download } from 'lucide-react';

interface CourseViewerProps {
  course: Course;
  onStartQuiz: (quiz: QuizType) => void;
}

const CourseViewer: React.FC<CourseViewerProps> = ({ course, onStartQuiz }) => {
  const [activeModuleIndex, setActiveModuleIndex] = useState(0);
  const [activeLessonIndex, setActiveLessonIndex] = useState(0);
  const [expandedModules, setExpandedModules] = useState<{ [key: number]: boolean }>({ 0: true });

  const activeModule = course.modules[activeModuleIndex];
  const activeLesson = activeModule.lessons[activeLessonIndex];

  const toggleModule = (index: number) => {
    setExpandedModules(prev => ({ ...prev, [index]: !prev[index] }));
  };

  const selectLesson = (moduleIndex: number, lessonIndex: number) => {
    setActiveModuleIndex(moduleIndex);
    setActiveLessonIndex(lessonIndex);
    if (!expandedModules[moduleIndex]) {
        toggleModule(moduleIndex);
    }
  };

  const nextLesson = () => {
    if (activeLessonIndex < activeModule.lessons.length - 1) {
      setActiveLessonIndex(activeLessonIndex + 1);
    } else if (activeModuleIndex < course.modules.length - 1) {
      setActiveModuleIndex(activeModuleIndex + 1);
      setActiveLessonIndex(0);
    }
  };

  const prevLesson = () => {
    if (activeLessonIndex > 0) {
      setActiveLessonIndex(activeLessonIndex - 1);
    } else if (activeModuleIndex > 0) {
      const prevModule = course.modules[activeModuleIndex - 1];
      setActiveModuleIndex(activeModuleIndex - 1);
      setActiveLessonIndex(prevModule.lessons.length - 1);
    }
  };
  
  const isLastLessonInModule = activeLessonIndex === activeModule.lessons.length - 1;

  return (
    <div className="flex flex-col md:flex-row gap-8 max-w-screen-2xl mx-auto">
      {/* Sidebar */}
      <aside className="w-full md:w-1/4 lg:w-1/5 bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg">
        <h2 className="text-xl font-bold mb-4 text-gray-800 dark:text-white">{course.title}</h2>
        <nav className="space-y-2">
          {course.modules.map((module, modIndex) => (
            <div key={modIndex}>
              <button
                onClick={() => toggleModule(modIndex)}
                className="w-full flex justify-between items-center text-left p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                <span className="font-semibold text-gray-700 dark:text-gray-200">{`Module ${module.module_number}: ${module.title}`}</span>
                {expandedModules[modIndex] ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
              </button>
              {expandedModules[modIndex] && (
                <ul className="pl-4 mt-2 space-y-1 border-l-2 border-blue-200 dark:border-blue-800">
                  {module.lessons.map((lesson, lessIndex) => (
                    <li key={lessIndex}>
                      <a
                        href="#"
                        onClick={(e) => { e.preventDefault(); selectLesson(modIndex, lessIndex); }}
                        className={`block p-2 rounded-md text-sm ${
                          activeModuleIndex === modIndex && activeLessonIndex === lessIndex
                            ? 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 font-semibold'
                            : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                        }`}
                      >
                        {`${lesson.lesson_number}. ${lesson.title}`}
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="w-full md:w-3/4 lg:w-4/5">
        <div className="bg-white dark:bg-gray-800 p-8 rounded-xl shadow-lg">
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-blue-600 dark:text-blue-400">{`Module ${activeModule.module_number}: ${activeModule.title}`}</h3>
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white mt-1">{activeLesson.title}</h1>
          </div>
          
          <div className="prose prose-lg dark:prose-invert max-w-none prose-blue">
            <p className="lead">{activeLesson.intro}</p>
            {activeLesson.visual && (
              <figure className="my-8 bg-gray-50 dark:bg-gray-900 rounded-lg p-4">
                {activeLesson.visual.type === 'diagram' && activeLesson.visual.content ? (
                  <MermaidDiagram code={activeLesson.visual.content} />
                ) : (
                  <img src={activeLesson.visual.content || 'https://picsum.photos/800/400'} alt={activeLesson.visual.alt_text} className="w-full h-auto rounded-md" />
                )}
                <figcaption className="text-center text-sm mt-2 text-gray-600 dark:text-gray-400">{activeLesson.visual.caption}</figcaption>
              </figure>
            )}
            <div dangerouslySetInnerHTML={{ __html: activeLesson.content.replace(/\n/g, '<br/>') }} />
          </div>

          {/* Related Videos */}
          <div className="mt-12 border-t pt-8">
            <h3 className="text-2xl font-bold mb-4">Related Videos</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {activeModule.related_videos.map((video, index) => (
                <a key={index} href={video.url} target="_blank" rel="noopener noreferrer" className="group block bg-gray-50 dark:bg-gray-700 p-4 rounded-lg hover:shadow-md transition">
                  <img src={video.thumbnail_url} alt={video.title} className="w-full h-auto rounded-md mb-2" />
                  <h4 className="font-semibold text-blue-600 dark:text-blue-400 group-hover:underline">{video.title}</h4>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{video.channel}</p>
                </a>
              ))}
            </div>
          </div>

          {/* Navigation */}
          <div className="mt-12 flex justify-between items-center border-t pt-8">
            <button onClick={prevLesson} disabled={activeModuleIndex === 0 && activeLessonIndex === 0} className="px-4 py-2 bg-gray-200 dark:bg-gray-700 rounded-lg disabled:opacity-50">Previous</button>
            <span className="text-sm font-medium">{`Lesson ${activeLesson.lesson_number} of ${activeModule.lessons.length}`}</span>
            {isLastLessonInModule ? (
              <button onClick={() => onStartQuiz(activeModule.quiz)} className="px-6 py-3 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 transition">Take Module Quiz</button>
            ) : (
              <button onClick={nextLesson} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Next Lesson</button>
            )}
          </div>

        </div>
      </main>
    </div>
  );
};

export default CourseViewer;
