
export type AppView = 'generator' | 'progress' | 'viewer' | 'quiz';

export interface CourseGenerationParams {
  topic: string;
  moduleCount: number;
  lessonsPerModule: number;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  tone: 'Formal' | 'Conversational' | 'Academic';
  includeImages: boolean;
  includeVideos: boolean;
}

export interface Course {
  title: string;
  subtitle: string;
  description: string;
  modules: Module[];
}

export interface Module {
  module_number: number;
  title: string;
  overview: string;
  objectives: string[];
  lessons: Lesson[];
  quiz: Quiz;
  related_videos: YouTubeVideo[];
}

export interface Lesson {
  lesson_number: number;
  title: string;
  intro: string;
  content: string; // Markdown format
  visual?: VisualContent;
}

export interface VisualContent {
  type: 'diagram' | 'photo' | 'illustration';
  prompt: string;
  alt_text: string;
  caption: string;
  content?: string; // URL for images, Mermaid code for diagrams
}

export interface Quiz {
  title: string;
  questions: Question[];
}

export interface Question {
  question_number: number;
  type: 'mcq' | 'true_false' | 'short_answer';
  question_text: string;
  options?: string[];
  correct_answer: string;
  explanation: string;
  points: number;
}

export interface YouTubeVideo {
  title: string;
  channel: string;
  url: string;
  thumbnail_url: string;
}

export type AspectRatio = "1:1" | "16:9" | "9:16" | "4:3" | "3:4";
