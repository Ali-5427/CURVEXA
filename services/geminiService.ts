
import { GoogleGenAI, Type } from "@google/genai";
import type { Course, CourseGenerationParams } from '../types';

const API_KEY = process.env.API_KEY;
if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const courseSchema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING, description: "Main title of the course." },
    subtitle: { type: Type.STRING, description: "A brief, catchy subtitle." },
    description: { type: Type.STRING, description: "A 2-3 sentence course description." },
    modules: {
      type: Type.ARRAY,
      description: "An array of course modules.",
      items: {
        type: Type.OBJECT,
        properties: {
          module_number: { type: Type.INTEGER },
          title: { type: Type.STRING },
          overview: { type: Type.STRING, description: "A 2-3 sentence overview of the module." },
          objectives: { type: Type.ARRAY, items: { type: Type.STRING } },
          lessons: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                lesson_number: { type: Type.INTEGER },
                title: { type: Type.STRING },
                intro: { type: Type.STRING, description: "Brief introduction to the lesson." },
                content: { type: Type.STRING, description: "Full lesson content in Markdown format (500-800 words)." },
                visual: {
                  type: Type.OBJECT,
                  description: "A visual aid for the lesson. Can be a diagram or a photo/illustration. Can be null if no visual is needed.",
                  nullable: true,
                  properties: {
                    type: { type: Type.STRING, enum: ['diagram', 'photo', 'illustration'] },
                    prompt: { type: Type.STRING, description: "A detailed, refined prompt for image generation or a concept for a diagram." },
                    alt_text: { type: Type.STRING, description: "Concise alt text for accessibility (max 125 chars)." },
                    caption: { type: Type.STRING, description: "An educational caption for the visual." },
                  },
                },
              },
            },
          },
          quiz: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING, description: "Title of the module quiz." },
              questions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    question_number: { type: Type.INTEGER },
                    type: { type: Type.STRING, enum: ['mcq', 'true_false', 'short_answer'] },
                    question_text: { type: Type.STRING },
                    options: { type: Type.ARRAY, nullable: true, items: { type: Type.STRING } },
                    correct_answer: { type: Type.STRING },
                    explanation: { type: Type.STRING, description: "Why the answer is correct." },
                    points: { type: Type.INTEGER },
                  },
                },
              },
            },
          },
          related_videos: {
            type: Type.ARRAY,
            description: "Top 3 relevant YouTube videos for the module.",
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                channel: { type: Type.STRING },
                url: { type: Type.STRING },
                thumbnail_url: { type: Type.STRING },
              },
            },
          },
        },
      },
    },
  },
};

export const generateCourse = async (
  params: CourseGenerationParams, 
  updateProgress: (progress: number, message: string) => void
): Promise<Course> => {
  const { topic, moduleCount, lessonsPerModule, difficulty, tone, includeImages } = params;
  
  const prompt = `
    You are an expert course creator and instructional designer. Generate a complete, engaging, and accurate online course based on the following specifications.
    Use the Google Search tool to find up-to-date information and ensure factual accuracy. For complex topics, reason deeply to provide a comprehensive and well-structured output.

    Topic: ${topic}
    Number of Modules: ${moduleCount}
    Lessons per Module: ${lessonsPerModule}
    Target Difficulty: ${difficulty}
    Tone of Voice: ${tone}
    Include Visuals: ${includeImages}

    **Instructions:**
    1.  **Course Structure:** Create a logical flow from basic concepts to advanced topics.
    2.  **Content:** Write detailed, educational, and engaging lesson content in Markdown format.
    3.  **Visuals:** For each lesson, if 'Include Visuals' is true, suggest ONE relevant visual aid. This can be a 'diagram' for concepts, flowcharts, etc., or a 'photo'/'illustration' for concrete examples. Create a detailed prompt for generating this visual.
    4.  **Quizzes:** For each module, create a quiz with a mix of question types (4 MCQ, 1 True/False, 1 Short Answer) to test understanding.
    5.  **Videos:** Use search to find 3 real, relevant, and high-quality YouTube videos (under 20 minutes) for each module. Provide their title, channel, and URL.
    6.  **Output:** Return a single, valid JSON object that strictly adheres to the provided schema. Do not include any text or markdown formatting outside of the JSON object.
  `;

  try {
    updateProgress(15, 'Sending request to Gemini Pro...');
    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: courseSchema,
        tools: [{ googleSearch: {} }],
        thinkingConfig: { thinkingBudget: 32768 }
      },
    });
    
    updateProgress(75, 'Parsing the AI response...');
    
    const jsonText = response.text.trim();
    const courseData = JSON.parse(jsonText);
    
    // Ensure at least empty arrays for non-nullable array fields if model omits them
    courseData.modules.forEach((module: any) => {
        if (!module.objectives) module.objectives = [];
        if (!module.lessons) module.lessons = [];
        if (!module.related_videos) module.related_videos = [];
        if (module.quiz && !module.quiz.questions) module.quiz.questions = [];
    });

    return courseData as Course;

  } catch (error) {
    console.error("Error generating course:", error);
    throw new Error("Failed to generate course. The AI model may have returned an invalid response.");
  }
};


export const generateMermaidCode = async (concept: string): Promise<string> => {
    const prompt = `
    Generate Mermaid diagram code for this concept: "${concept}".
    
    Requirements:
    - Use Mermaid syntax ONLY.
    - The diagram should be clear, educational, and visually appealing.
    - Keep it concise, with a maximum of 15 nodes.
    - Return ONLY the Mermaid code inside a \`\`\`mermaid ... \`\`\` block, with no other explanation.
    
    Example for "Git Branching":
    \`\`\`mermaid
    graph TD
        A[main] --> B(git branch feature);
        A --> C(git checkout feature);
        C --> D{Work on feature};
        D --> E(git add .);
        E --> F(git commit -m "feat: new feature");
        F --> G(git checkout main);
        G --> H(git merge feature);
    \`\`\`
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });

        const text = response.text;
        const mermaidCode = text.match(/```mermaid\n([\s\S]*?)\n```/);
        return mermaidCode ? mermaidCode[1] : 'graph TD; A[Error generating diagram];';
    } catch (error) {
        console.error("Error generating mermaid code:", error);
        return 'graph TD; A[Error generating diagram];';
    }
};
