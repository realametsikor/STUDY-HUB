export interface Topic {
  title: string;
  content: string;
}

export interface Summary {
  title: string;
  topics: Topic[];
  keyTakeaways: string[];
}

export interface Flashcard {
  question: string;
  answer: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

export interface StudyData {
  summary: Summary;
  flashcards: Flashcard[];
  quiz: QuizQuestion[];
  audioScript: string;
  audioUrl?: string; // Cache the generated audio data-URL
}

export interface StudySession {
  id: string;
  title: string;
  timestamp: number;
  sourceName: string; // "My Notes.txt", "Pasted text", etc.
  sourceType: "pdf" | "image" | "text" | "paste";
  data: StudyData;
}

// Database Models
export interface Course {
  id: string; // e.g. "CSCI-101"
  code: string; // e.g. "CSCI 101"
  name: string; // e.g. "Introduction to Computer Science"
  createdAt?: any;
}

export interface DocumentModel {
  id: string;
  courseId: string;
  title: string;
  type: "past_questions" | "slides" | "notes";
  textContent: string;
  uploadedAt: any;
  hasSummary: boolean;
  hasFlashcards: boolean;
  hasQuiz: boolean;
  hasAudio: boolean;
}

export interface GeneratedContentModel {
  id: string; // Same as DocumentModel ID
  summary?: Summary;
  flashcards?: Flashcard[];
  quiz?: QuizQuestion[];
  audioScript?: string;
  audioUrl?: string;
}
