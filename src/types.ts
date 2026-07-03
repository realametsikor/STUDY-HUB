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
