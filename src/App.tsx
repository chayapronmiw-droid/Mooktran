import { useCallback, useMemo, useState } from "react";
import { Header } from "./components/Header";
import { HistoryView } from "./components/HistoryView";
import { MobileBottomNav } from "./components/MobileBottomNav";
import { SavedVocabView } from "./components/SavedVocabView";
import { TranslatorWorkspace } from "./components/TranslatorWorkspace";
import { useLocalStorageState } from "./hooks/useLocalStorageState";
import { useSpeechAudio } from "./hooks/useSpeechAudio";
import {
  ActiveTab,
  LANGUAGE_MAP,
  LanguageCode,
  SavedVocabItem,
  TranslationRecord,
  TranslationResult,
} from "./types/translator";

function makePairKey(
  sourceLang: LanguageCode,
  targetLang: LanguageCode,
  sourceText: string
) {
  return `${sourceLang}:${targetLang}:${sourceText.trim()}`;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("translate");
  const [sourceLang, setSourceLang] = useState<LanguageCode>("th");
  const [targetLang, setTargetLang] = useState<LanguageCode>("en");
  const [sourceText, setSourceText] = useState<string>("");
  const [result, setResult] = useState<TranslationResult | null>(null);
  const [isTranslating, setIsTranslating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [history, setHistory] = useLocalStorageState<TranslationRecord[]>(
    "lumitranslate_history_v1",
    []
  );
  const [savedVocab, setSavedVocab] = useLocalStorageState<SavedVocabItem[]>(
    "lumitranslate_saved_v1",
    []
  );

  const { playingKey, loadingKey, audioError, clearAudioError, speak, stop } =
    useSpeechAudio();

  const savedKeys = useMemo(() => {
    const set = new Set<string>();
    for (const item of savedVocab) {
      set.add(makePairKey(item.sourceLang, item.targetLang, item.sourceText));
    }
    return set;
  }, [savedVocab]);

  const isCurrentSaved = useMemo(() => {
    if (!result || !sourceText.trim()) return false;
    return savedKeys.has(makePairKey(sourceLang, targetLang, sourceText));
  }, [result, savedKeys, sourceLang, sourceText, targetLang]);

  const handleChangeSourceLang = (nextLang: LanguageCode) => {
    stop();
    clearAudioError();
    if (nextLang === targetLang) {
      setTargetLang(sourceLang);
    }
    setSourceLang(nextLang);
    setResult(null);
    setError(null);
  };

  const handleChangeTargetLang = (nextLang: LanguageCode) => {
    stop();
    clearAudioError();
    if (nextLang === sourceLang) {
      setSourceLang(targetLang);
    }
    setTargetLang(nextLang);
    setResult(null);
    setError(null);
  };

  const handleSwapLanguages = () => {
    stop();
    clearAudioError();
    const prevSource = sourceLang;
    const prevTarget = targetLang;
    setSourceLang(prevTarget);
    setTargetLang(prevSource);

    if (result?.translatedText) {
      const prevSourceText = sourceText;
      setSourceText(result.translatedText);
      setResult({
        translatedText: prevSourceText,
        phonetic: "",
        nuanceNote: "",
      });
    } else {
      setResult(null);
    }
    setError(null);
  };

  const handleTranslate = useCallback(
    async (overrideText?: string) => {
      const textToTranslate = (overrideText ?? sourceText).trim();
      if (!textToTranslate) return;

      stop();
      clearAudioError();
      setIsTranslating(true);
      setError(null);

      try {
        const res = await fetch("/api/translate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            text: textToTranslate,
            sourceLang,
            targetLang,
          }),
        });

        const data = (await res.json()) as {
          translatedText?: string;
          phonetic?: string;
          nuanceNote?: string;
          error?: string;
        };

        if (!res.ok || !data.translatedText) {
          throw new Error(
            data.error || "ไม่สามารถแปลภาษาได้ในขณะนี้ กรุณาลองใหม่อีกครั้ง"
          );
        }

        const nextResult: TranslationResult = {
          translatedText: data.translatedText,
          phonetic: data.phonetic || "",
          nuanceNote: data.nuanceNote || "",
        };

        setResult(nextResult);

        const newRecord: TranslationRecord = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          sourceLang,
          targetLang,
          sourceText: textToTranslate,
          translatedText: nextResult.translatedText,
          phonetic: nextResult.phonetic,
          nuanceNote: nextResult.nuanceNote,
          createdAt: Date.now(),
        };

        setHistory((prev) => {
          const filtered = prev.filter(
            (item) =>
              !(
                item.sourceLang === newRecord.sourceLang &&
                item.targetLang === newRecord.targetLang &&
                item.sourceText.trim() === newRecord.sourceText
              )
          );
          return [newRecord, ...filtered].slice(0, 100);
        });
      } catch (err: unknown) {
        const message =
          err instanceof Error
            ? err.message
            : "เกิดข้อผิดพลาดในการเชื่อมต่อ กรุณาลองใหม่อีกครั้ง";
        setError(message);
      } finally {
        setIsTranslating(false);
      }
    },
    [clearAudioError, setHistory, sourceLang, sourceText, stop, targetLang]
  );

  const handleClear = () => {
    stop();
    clearAudioError();
    setSourceText("");
    setResult(null);
    setError(null);
  };

  const handleToggleSaveCurrent = () => {
    if (!result?.translatedText || !sourceText.trim()) return;
    const key = makePairKey(sourceLang, targetLang, sourceText);

    setSavedVocab((prev) => {
      const exists = prev.some(
        (item) =>
          makePairKey(item.sourceLang, item.targetLang, item.sourceText) === key
      );
      if (exists) {
        return prev.filter(
          (item) =>
            makePairKey(item.sourceLang, item.targetLang, item.sourceText) !==
            key
        );
      }
      const nextItem: SavedVocabItem = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        sourceLang,
        targetLang,
        sourceText: sourceText.trim(),
        translatedText: result.translatedText,
        phonetic: result.phonetic,
        nuanceNote: result.nuanceNote,
        savedAt: Date.now(),
      };
      return [nextItem, ...prev];
    });
  };

  const handleToggleSaveRecord = (record: TranslationRecord) => {
    const key = makePairKey(
      record.sourceLang,
      record.targetLang,
      record.sourceText
    );
    setSavedVocab((prev) => {
      const exists = prev.some(
        (item) =>
          makePairKey(item.sourceLang, item.targetLang, item.sourceText) === key
      );
      if (exists) {
        return prev.filter(
          (item) =>
            makePairKey(item.sourceLang, item.targetLang, item.sourceText) !==
            key
        );
      }
      const nextItem: SavedVocabItem = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        sourceLang: record.sourceLang,
        targetLang: record.targetLang,
        sourceText: record.sourceText,
        translatedText: record.translatedText,
        phonetic: record.phonetic,
        nuanceNote: record.nuanceNote,
        savedAt: Date.now(),
      };
      return [nextItem, ...prev];
    });
  };

  const handleLoadEntry = (
    entry: Pick<
      TranslationRecord,
      | "sourceLang"
      | "targetLang"
      | "sourceText"
      | "translatedText"
      | "phonetic"
      | "nuanceNote"
    >
  ) => {
    stop();
    clearAudioError();
    setSourceLang(entry.sourceLang);
    setTargetLang(entry.targetLang);
    setSourceText(entry.sourceText);
    setResult({
      translatedText: entry.translatedText,
      phonetic: entry.phonetic,
      nuanceNote: entry.nuanceNote,
    });
    setError(null);
    setActiveTab("translate");
  };

  const handlePrimaryHeaderAction = () => {
    if (activeTab !== "translate") {
      setActiveTab("translate");
      return;
    }
    const sample = LANGUAGE_MAP[sourceLang].sampleText;
    setSourceText(sample);
    handleTranslate(sample);
  };

  const primaryHeaderLabel =
    activeTab === "translate" ? "ลองประโยคตัวอย่าง" : "กลับหน้าแปลภาษา";

  return (
    <div className="min-h-screen flex flex-col">
      <Header
        activeTab={activeTab}
        onSelectTab={(tab) => {
          stop();
          setActiveTab(tab);
        }}
        historyCount={history.length}
        savedCount={savedVocab.length}
        onPrimaryAction={handlePrimaryHeaderAction}
        primaryActionLabel={primaryHeaderLabel}
      />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-24 md:pb-14">
        {activeTab === "translate" && (
          <TranslatorWorkspace
            sourceLang={sourceLang}
            targetLang={targetLang}
            sourceText={sourceText}
            result={result}
            isTranslating={isTranslating}
            error={error}
            isSaved={isCurrentSaved}
            playingKey={playingKey}
            loadingAudioKey={loadingKey}
            audioError={audioError}
            onChangeSourceLang={handleChangeSourceLang}
            onChangeTargetLang={handleChangeTargetLang}
            onSwapLanguages={handleSwapLanguages}
            onChangeSourceText={(text) => {
              setSourceText(text);
              if (!text.trim()) {
                setResult(null);
                setError(null);
              }
            }}
            onTranslate={handleTranslate}
            onClear={handleClear}
            onToggleSave={handleToggleSaveCurrent}
            onSpeak={speak}
          />
        )}

        {activeTab === "history" && (
          <HistoryView
            history={history}
            savedKeys={savedKeys}
            playingKey={playingKey}
            loadingAudioKey={loadingKey}
            onLoadRecord={handleLoadEntry}
            onDeleteRecord={(id) =>
              setHistory((prev) => prev.filter((item) => item.id !== id))
            }
            onClearAll={() => setHistory([])}
            onToggleSaveRecord={handleToggleSaveRecord}
            onSpeak={speak}
            onGoToTranslate={() => setActiveTab("translate")}
          />
        )}

        {activeTab === "saved" && (
          <SavedVocabView
            savedItems={savedVocab}
            playingKey={playingKey}
            loadingAudioKey={loadingKey}
            onRemoveSaved={(id) =>
              setSavedVocab((prev) => prev.filter((item) => item.id !== id))
            }
            onLoadSaved={handleLoadEntry}
            onSpeak={speak}
            onGoToTranslate={() => setActiveTab("translate")}
          />
        )}
      </main>

      <footer className="hidden md:block border-t border-[#E3E8F8] bg-white/50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex items-center justify-between text-xs text-[#7A86A1]">
          <span>LumiTranslate</span>
          <span>ไทย · จีน · อังกฤษ · ญี่ปุ่น · เกาหลี</span>
        </div>
      </footer>

      <MobileBottomNav
        activeTab={activeTab}
        onSelectTab={(tab) => {
          stop();
          setActiveTab(tab);
        }}
        historyCount={history.length}
        savedCount={savedVocab.length}
      />
    </div>
  );
}
