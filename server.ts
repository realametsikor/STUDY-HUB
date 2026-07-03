import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type, Modality } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Increase payload limits for large base64 file uploads (PDFs, images)
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Lazy initializer for Gemini client to handle missing keys gracefully on boot
let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is required. Please set it in the Secrets panel.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

/**
 * Encodes raw 16-bit PCM little-endian audio at 24kHz with a standard 44-byte WAV header.
 * This makes the audio natively playable in HTML5 <audio> tags without complex browser decoding.
 */
function encodeWav(pcmBuffer: Buffer, sampleRate = 24000, numChannels = 1, bitsPerSample = 16): Buffer {
  const header = Buffer.alloc(44);
  const blockAlign = numChannels * (bitsPerSample / 8);
  const byteRate = sampleRate * blockAlign;
  const dataSize = pcmBuffer.length;
  const fileSize = 36 + dataSize;

  // RIFF chunk descriptor
  header.write("RIFF", 0);
  header.writeUInt32LE(fileSize, 4);
  header.write("WAVE", 8);

  // fmt subchunk
  header.write("fmt ", 12);
  header.writeUInt32LE(16, 16); // Subchunk1Size (16 for PCM)
  header.writeUInt16LE(1, 20);  // AudioFormat (1 for PCM)
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);

  // data subchunk
  header.write("data", 36);
  header.writeUInt32LE(dataSize, 40);

  return Buffer.concat([header, pcmBuffer]);
}

// ==================== API ROUTES ====================

/**
 * Health check
 */
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

/**
 * Generate Study Guide, Quizzes, Flashcards, and Audio Script from slides or documents.
 */
app.post("/api/study/generate", async (req, res) => {
  try {
    const { text, fileData, fileName, mimeType } = req.body;
    const ai = getAiClient();

    let contents: any[] = [];

    if (fileData && mimeType) {
      // Clean base64 data header if present
      const base64Data = fileData.replace(/^data:.*?;base64,/, "");
      contents.push({
        inlineData: {
          mimeType: mimeType,
          data: base64Data,
        },
      });
    }

    // Add prompt instructions
    const userPrompt = text
      ? `Here is the pasted text study material: \n\n${text}\n\nPlease process this material.`
      : `Please process the attached lecture slides / document: ${fileName || "document"}.`;

    contents.push({
      text: `${userPrompt}

Analyze the provided material thoroughly and produce:
1. A structured summary categorized into clean subtopics.
2. A list of 5 to 10 interactive flashcards.
3. A timed multiple-choice quiz of 5 to 10 questions.
4. An engaging, friendly, educational radio/podcast-style audio script (approx. 150-250 words) that recaps the core insights as if a warm, supportive tutor is speaking to a university student.

Ensure that the options list in the quiz contains exactly 4 entries and that the 'correctAnswer' matches one of those options EXACTLY.`,
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents,
      config: {
        systemInstruction: "You are an expert, friendly university professor and AI learning assistant designed to help students master complex course materials.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING, description: "A highly clear, comprehensive title of the study guide." },
                topics: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      title: { type: Type.STRING, description: "The subtopic or module title." },
                      content: { type: Type.STRING, description: "Rich, comprehensive summary content for this topic. Use clear formatting, bullet points, and highlight terms." }
                    },
                    required: ["title", "content"]
                  },
                  description: "High-yield summary breakdowns of the content."
                },
                keyTakeaways: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "3 to 5 core takeaway formulas, facts, or concepts to memorize."
                }
              },
              required: ["title", "topics", "keyTakeaways"]
            },
            flashcards: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  question: { type: Type.STRING, description: "The core prompt or question on the front." },
                  answer: { type: Type.STRING, description: "The clear, direct answer on the back." }
                },
                required: ["question", "answer"]
              },
              description: "5 to 10 flashcards for rapid active recall."
            },
            quiz: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  question: { type: Type.STRING, description: "A multiple choice question testing deep comprehension." },
                  options: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "Exactly 4 distinct plausible options."
                  },
                  correctAnswer: { type: Type.STRING, description: "The correct option. Must match one of the options elements EXACTLY." },
                  explanation: { type: Type.STRING, description: "A concise description of why this is correct and why other choices are wrong." }
                },
                required: ["question", "options", "correctAnswer", "explanation"]
              },
              description: "5 to 10 multiple choice practice questions."
            },
            audioScript: {
              type: Type.STRING,
              description: "A high-yield verbal summary (approx. 150-250 words) written to be read aloud as a revision podcast. Include warm greetings like 'Hi study buddies!' or 'Welcome back to your StudyHub recap!'."
            }
          },
          required: ["summary", "flashcards", "quiz", "audioScript"]
        }
      }
    });

    const parsedData = JSON.parse(response.text || "{}");
    res.json(parsedData);
  } catch (error: any) {
    console.error("Study generation failed:", error);
    res.status(500).json({ error: error.message || "Failed to analyze document" });
  }
});

/**
 * Text-to-Speech conversion for the generated revision summary audio.
 */
app.post("/api/study/tts", async (req, res) => {
  try {
    const { script } = req.body;
    if (!script) {
      return res.status(400).json({ error: "Script is required for TTS synthesis" });
    }

    const ai = getAiClient();

    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-tts-preview",
      contents: [{ parts: [{ text: `Read this lecture summary cheerfully, engagingly, and clearly: ${script}` }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: "Kore" }, // Best voice for teaching/guidance (warm & clear)
          },
        },
      },
    });

    const base64PCM = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64PCM) {
      throw new Error("No audio data returned from Gemini TTS model");
    }

    // Decode PCM base64 to server buffer
    const pcmBuffer = Buffer.from(base64PCM, "base64");

    // Prepend a standard WAV header so browsers can play it directly via HTML5 <audio>
    const wavBuffer = encodeWav(pcmBuffer, 24000, 1, 16);
    const base64Wav = wavBuffer.toString("base64");

    res.json({ audioUrl: `data:audio/wav;base64,${base64Wav}` });
  } catch (error: any) {
    console.error("TTS generation failed:", error);
    res.status(500).json({ error: error.message || "Failed to synthesize speech" });
  }
});

// ==================== VITE CLIENT MIDDLEWARE ====================

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`StudyHub backend running on http://localhost:${PORT}`);
  });
}

startServer();
