import { useCallback, useEffect, useRef, useState } from "react";
import { LANGUAGE_MAP, LanguageCode } from "../types/translator";

export function useSpeechAudio() {
  const [playingKey, setPlayingKey] = useState<string | null>(null);
  const [loadingKey, setLoadingKey] = useState<string | null>(null);
  const [audioError, setAudioError] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const cacheRef = useRef<Map<string, string>>(new Map());
  const activeKeyRef = useRef<string | null>(null);

  const stop = useCallback(() => {
    activeKeyRef.current = null;
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setPlayingKey(null);
    setLoadingKey(null);
  }, []);

  useEffect(() => {
    return () => {
      stop();
    };
  }, [stop]);

  const speakWithBrowserFallback = useCallback(
    (text: string, lang: LanguageCode, key: string): boolean => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) {
        return false;
      }
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = LANGUAGE_MAP[lang].bcp47;
        utterance.rate = 0.95;

        const voices = window.speechSynthesis.getVoices();
        const langPrefix = LANGUAGE_MAP[lang].bcp47.split("-")[0];
        const matchedVoice =
          voices.find((v) => v.lang === LANGUAGE_MAP[lang].bcp47) ||
          voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix));
        if (matchedVoice) {
          utterance.voice = matchedVoice;
        }

        utterance.onend = () => {
          if (activeKeyRef.current === key) {
            setPlayingKey(null);
            activeKeyRef.current = null;
          }
        };
        utterance.onerror = () => {
          if (activeKeyRef.current === key) {
            setPlayingKey(null);
            activeKeyRef.current = null;
          }
        };

        activeKeyRef.current = key;
        setPlayingKey(key);
        setLoadingKey(null);
        window.speechSynthesis.speak(utterance);
        return true;
      } catch {
        return false;
      }
    },
    []
  );

  const playDataUrl = useCallback((dataUrl: string, key: string) => {
    return new Promise<void>((resolve, reject) => {
      const audio = new Audio(dataUrl);
      audioRef.current = audio;

      audio.onended = () => {
        if (activeKeyRef.current === key) {
          setPlayingKey(null);
          activeKeyRef.current = null;
        }
        audioRef.current = null;
        resolve();
      };

      audio.onerror = () => {
        audioRef.current = null;
        reject(new Error("Audio playback failed"));
      };

      audio
        .play()
        .then(() => {
          if (activeKeyRef.current === key) {
            setLoadingKey(null);
            setPlayingKey(key);
          } else {
            audio.pause();
          }
        })
        .catch((err) => {
          audioRef.current = null;
          reject(err);
        });
    });
  }, []);

  const speak = useCallback(
    async (text: string, lang: LanguageCode, key: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;

      if (playingKey === key || loadingKey === key) {
        stop();
        return;
      }

      stop();
      setAudioError(null);
      activeKeyRef.current = key;

      const cacheKey = `${lang}:${trimmed}`;
      const cachedUrl = cacheRef.current.get(cacheKey);
      if (cachedUrl) {
        setLoadingKey(key);
        try {
          await playDataUrl(cachedUrl, key);
          return;
        } catch {
          // Fall through to browser speech synthesis if cached audio fails
        }
      }

      setLoadingKey(key);
      try {
        const res = await fetch("/api/tts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: trimmed, lang }),
        });

        if (!res.ok) {
          throw new Error("TTS endpoint error");
        }

        const data = (await res.json()) as {
          audioBase64?: string;
          mimeType?: string;
        };

        if (!data.audioBase64) {
          throw new Error("No audio returned");
        }

        const dataUrl = `data:${data.mimeType || "audio/wav"};base64,${data.audioBase64}`;
        cacheRef.current.set(cacheKey, dataUrl);

        if (activeKeyRef.current !== key) {
          return;
        }

        await playDataUrl(dataUrl, key);
      } catch {
        if (activeKeyRef.current !== key) {
          return;
        }
        const ok = speakWithBrowserFallback(trimmed, lang, key);
        if (!ok) {
          setLoadingKey(null);
          setPlayingKey(null);
          activeKeyRef.current = null;
          setAudioError("ไม่สามารถเล่นเสียงอ่านได้ในขณะนี้");
        }
      }
    },
    [loadingKey, playDataUrl, playingKey, speakWithBrowserFallback, stop]
  );

  return {
    playingKey,
    loadingKey,
    audioError,
    clearAudioError: () => setAudioError(null),
    speak,
    stop,
  };
}
