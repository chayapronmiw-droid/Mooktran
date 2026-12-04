import "dotenv/config";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === "production";

const SUPPORTED_LANGUAGES: Record<
  string,
  { nameEn: string; nameTh: string; speechStyle: string }
> = {
  th: {
    nameEn: "Thai",
    nameTh: "ภาษาไทย",
    speechStyle: "Clear, natural native Thai pronunciation at a moderate pace",
  },
  zh: {
    nameEn: "Simplified Chinese (Mandarin)",
    nameTh: "ภาษาจีน",
    speechStyle: "Clear, natural standard Mandarin Chinese pronunciation at a moderate pace",
  },
  en: {
    nameEn: "English",
    nameTh: "ภาษาอังกฤษ",
    speechStyle: "Clear, natural native English pronunciation at a moderate pace",
  },
  ja: {
    nameEn: "Japanese",
    nameTh: "ภาษาญี่ปุ่น",
    speechStyle: "Clear, natural standard Tokyo Japanese pronunciation at a moderate pace",
  },
  ko: {
    nameEn: "Korean",
    nameTh: "ภาษาเกาหลี",
    speechStyle: "Clear, natural standard Seoul Korean pronunciation at a moderate pace",
  },
};

function getAiClient() {
  return new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function getTtsAiClient() {
  return new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    apiVersion: "v1beta",
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

const ai = getAiClient();
const ttsAi = getTtsAiClient();

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  app.post("/api/translate", async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        return res.status(500).json({
          error: "ยังไม่ได้ตั้งค่า GEMINI_API_KEY บนเซิร์ฟเวอร์",
        });
      }

      const { text, sourceLang, targetLang } = req.body ?? {};
      if (typeof text !== "string" || !text.trim()) {
        return res.status(400).json({ error: "กรุณาพิมพ์ข้อความที่ต้องการแปล" });
      }
      if (text.length > 3000) {
        return res
          .status(400)
          .json({ error: "ข้อความยาวเกิน 3,000 ตัวอักษร กรุณาย่อข้อความให้สั้นลง" });
      }

      const src = SUPPORTED_LANGUAGES[String(sourceLang)];
      const tgt = SUPPORTED_LANGUAGES[String(targetLang)];
      if (!src || !tgt) {
        return res.status(400).json({ error: "ภาษาที่เลือกไม่รองรับในระบบ" });
      }

      if (sourceLang === targetLang) {
        return res.json({
          translatedText: text.trim(),
          phonetic: "",
          nuanceNote: "",
        });
      }

      const prompt = `Translate the following ${src.nameEn} text into natural, accurate ${tgt.nameEn}.

Source text (${src.nameEn}):
"""
${text.trim()}
"""

Rules:
1. "translatedText": Provide only the natural translation in ${tgt.nameEn}, preserving tone, punctuation, and meaning.
2. "phonetic": Provide a clear pronunciation guide for the translated text:
   - For Chinese: Pinyin with tone marks.
   - For Japanese: Romaji (or reading guide).
   - For Korean: Revised Romanization.
   - For Thai: Royal Thai General System / clear phonetic syllables for learners.
   - For English: Simple phonetic reading or IPA if it is a short phrase/word, or empty string for long multi-sentence paragraphs.
3. "nuanceNote": A concise 1-sentence helpful learning note in Thai explaining politeness level, grammar nuance, or usage tip when useful (keep brief and natural, or empty string if trivial).`;

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: prompt,
        config: {
          systemInstruction:
            "You are an expert multilingual linguist specializing in Thai, Chinese, English, Japanese, and Korean translation. Always return valid JSON matching the requested schema.",
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              translatedText: {
                type: Type.STRING,
                description: "The translated text in the target language.",
              },
              phonetic: {
                type: Type.STRING,
                description: "Romanization or pronunciation guide for the translation.",
              },
              nuanceNote: {
                type: Type.STRING,
                description: "Brief helpful note in Thai about tone or usage.",
              },
            },
            required: ["translatedText", "phonetic", "nuanceNote"],
          },
        },
      });

      const raw = (response.text ?? "").trim();
      if (!raw) {
        return res.status(502).json({ error: "ไม่สามารถสร้างคำแปลได้ กรุณาลองใหม่อีกครั้ง" });
      }

      const parsed = JSON.parse(raw) as {
        translatedText?: string;
        phonetic?: string;
        nuanceNote?: string;
      };

      return res.json({
        translatedText: (parsed.translatedText ?? "").trim(),
        phonetic: (parsed.phonetic ?? "").trim(),
        nuanceNote: (parsed.nuanceNote ?? "").trim(),
      });
    } catch (err: unknown) {
      console.error("Translation error:", err);
      const message =
        err instanceof Error ? err.message : "เกิดข้อผิดพลาดระหว่างการแปลภาษา";
      return res.status(500).json({
        error: "ไม่สามารถแปลภาษาได้ในขณะนี้ กรุณาลองใหม่อีกครั้ง",
        details: message,
      });
    }
  });

  app.post("/api/tts", async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        return res.status(500).json({
          error: "ยังไม่ได้ตั้งค่า GEMINI_API_KEY บนเซิร์ฟเวอร์",
        });
      }

      const { text, lang } = req.body ?? {};
      if (typeof text !== "string" || !text.trim()) {
        return res.status(400).json({ error: "ไม่มีข้อความสำหรับอ่านออกเสียง" });
      }
      if (text.length > 1500) {
        return res
          .status(400)
          .json({ error: "ข้อความยาวเกินไปสำหรับการสังเคราะห์เสียงในครั้งเดียว" });
      }

      const langMeta = SUPPORTED_LANGUAGES[String(lang)];
      if (!langMeta) {
        return res.status(400).json({ error: "ภาษาที่เลือกไม่รองรับการออกเสียง" });
      }

      const response = await ttsAi.models.generateContent({
        model: "gemini-3.8-flash-lite-tts",
        contents: [
          {
            role: "user",
            parts: [
              {
                text: text.trim(),
                speechMetadata: {
                  style: langMeta.speechStyle,
                },
              },
            ],
          },
        ],
        config: {
          responseModalities: ["AUDIO"],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: "Kore" },
            },
          },
        },
      });

      const parts = response.candidates?.[0]?.content?.parts ?? [];
      const audioPart = parts.find((p) => p.inlineData?.data);
      const base64Audio = audioPart?.inlineData?.data;

      if (!base64Audio) {
        return res.status(502).json({ error: "ไม่สามารถสร้างเสียงอ่านได้" });
      }

      return res.json({
        audioBase64: base64Audio,
        mimeType: audioPart?.inlineData?.mimeType || "audio/wav",
      });
    } catch (err: unknown) {
      console.error("TTS error:", err);
      const message = err instanceof Error ? err.message : "TTS failed";
      return res.status(500).json({
        error: "ไม่สามารถสร้างเสียงอ่านได้ในขณะนี้",
        details: message,
      });
    }
  });

  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
