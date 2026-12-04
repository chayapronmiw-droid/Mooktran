import {
  ArrowLeftRight,
  Bookmark,
  Check,
  ChevronDown,
  Copy,
  Loader2,
  Square,
  Volume2,
  X,
} from "lucide-react";
import { useState } from "react";
import {
  LANGUAGE_MAP,
  LANGUAGES,
  LanguageCode,
  STARTER_PHRASES,
  TranslationResult,
} from "../types/translator";

interface TranslatorWorkspaceProps {
  sourceLang: LanguageCode;
  targetLang: LanguageCode;
  sourceText: string;
  result: TranslationResult | null;
  isTranslating: boolean;
  error: string | null;
  isSaved: boolean;
  playingKey: string | null;
  loadingAudioKey: string | null;
  audioError: string | null;
  onChangeSourceLang: (lang: LanguageCode) => void;
  onChangeTargetLang: (lang: LanguageCode) => void;
  onSwapLanguages: () => void;
  onChangeSourceText: (text: string) => void;
  onTranslate: (overrideText?: string) => void;
  onClear: () => void;
  onToggleSave: () => void;
  onSpeak: (text: string, lang: LanguageCode, key: string) => void;
}

export function TranslatorWorkspace({
  sourceLang,
  targetLang,
  sourceText,
  result,
  isTranslating,
  error,
  isSaved,
  playingKey,
  loadingAudioKey,
  audioError,
  onChangeSourceLang,
  onChangeTargetLang,
  onSwapLanguages,
  onChangeSourceText,
  onTranslate,
  onClear,
  onToggleSave,
  onSpeak,
}: TranslatorWorkspaceProps) {
  const [copied, setCopied] = useState(false);
  const [swappedSpin, setSwappedSpin] = useState(false);

  const sourceInfo = LANGUAGE_MAP[sourceLang];
  const targetInfo = LANGUAGE_MAP[targetLang];

  const handleCopy = async () => {
    if (!result?.translatedText) return;
    try {
      await navigator.clipboard.writeText(result.translatedText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback copy method
      const el = document.createElement("textarea");
      el.value = result.translatedText;
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleSwapClick = () => {
    setSwappedSpin((prev) => !prev);
    onSwapLanguages();
  };

  const isSourcePlaying = playingKey === "workspace-source";
  const isSourceLoading = loadingAudioKey === "workspace-source";
  const isTargetPlaying = playingKey === "workspace-target";
  const isTargetLoading = loadingAudioKey === "workspace-target";

  return (
    <div className="space-y-8">
      {/* Minimalist Hero Title */}
      <section className="pt-2 sm:pt-4">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1B243B] text-balance">
          แปลภาษา 5 ภาษาอย่างเป็นธรรมชาติ
        </h1>
        <p className="mt-1.5 text-sm sm:text-base text-[#4F5D7A] max-w-2xl">
          รองรับภาษาไทย จีน อังกฤษ ญี่ปุ่น และเกาหลี พร้อมเสียงอ่านและคลังคำศัพท์ส่วนตัว
        </p>
      </section>

      {/* Main Translator Surface */}
      <section aria-label="เครื่องมือแปลภาษา" className="space-y-4">
        {/* Unified Language Bar */}
        <div className="bg-white border border-[#E3E8F8] rounded-2xl p-2 sm:p-2.5 shadow-[0_6px_24px_rgba(74,114,245,0.05)] flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          {/* Source Language Select */}
          <div className="relative flex-1">
            <label htmlFor="source-lang-select" className="sr-only">
              ภาษาต้นทาง
            </label>
            <select
              id="source-lang-select"
              value={sourceLang}
              onChange={(e) =>
                onChangeSourceLang(e.target.value as LanguageCode)
              }
              className="w-full min-h-[44px] appearance-none bg-[#F4F7FF] hover:bg-[#EAF1FF] text-[#1B243B] font-medium text-sm sm:text-base pl-4 pr-10 py-2.5 rounded-xl border border-transparent focus:border-[#4A72F5] focus:bg-white focus:outline-none transition-colors duration-150 cursor-pointer"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.nameTh} ({lang.nativeName})
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-[#4F5D7A] pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" />
          </div>

          {/* Swap Button */}
          <button
            type="button"
            onClick={handleSwapClick}
            title="สลับภาษาต้นทางและปลายทาง"
            aria-label="สลับภาษาต้นทางและปลายทาง"
            className="min-h-[44px] min-w-[44px] self-center px-3.5 py-2 rounded-xl bg-[#F4F0FF] hover:bg-[#EAE3FF] text-[#6C4CE0] flex items-center justify-center gap-2 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6C4CE0] shrink-0"
          >
            <ArrowLeftRight
              className={`w-4 h-4 transition-transform duration-200 ${
                swappedSpin ? "rotate-180" : "rotate-0"
              }`}
            />
            <span className="sm:hidden text-xs font-medium whitespace-nowrap">
              สลับภาษา
            </span>
          </button>

          {/* Target Language Select */}
          <div className="relative flex-1">
            <label htmlFor="target-lang-select" className="sr-only">
              ภาษาปลายทาง
            </label>
            <select
              id="target-lang-select"
              value={targetLang}
              onChange={(e) =>
                onChangeTargetLang(e.target.value as LanguageCode)
              }
              className="w-full min-h-[44px] appearance-none bg-[#F6F3FF] hover:bg-[#EEE8FF] text-[#1B243B] font-medium text-sm sm:text-base pl-4 pr-10 py-2.5 rounded-xl border border-transparent focus:border-[#6C4CE0] focus:bg-white focus:outline-none transition-colors duration-150 cursor-pointer"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.nameTh} ({lang.nativeName})
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-[#4F5D7A] pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" />
          </div>
        </div>

        {/* Two-Column Source & Result Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5 items-stretch">
          {/* Source Text Card */}
          <div className="bg-white border border-[#E3E8F8] rounded-2xl p-4 sm:p-6 shadow-[0_6px_24px_rgba(74,114,245,0.05)] flex flex-col justify-between">
            <div>
              {/* Card Header */}
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#EEF2FB]">
                <div className="flex items-center gap-2 text-sm text-[#4F5D7A] min-w-0">
                  <span className="font-semibold text-[#1B243B] truncate">
                    {sourceInfo.nameTh}
                  </span>
                  <span aria-hidden="true" className="text-[#CBD5E1]">
                    ·
                  </span>
                  <span className="truncate">{sourceInfo.nativeName}</span>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    disabled={!sourceText.trim()}
                    onClick={() =>
                      onSpeak(sourceText, sourceLang, "workspace-source")
                    }
                    title="ฟังเสียงต้นฉบับ"
                    aria-label="ฟังเสียงต้นฉบับ"
                    className={`min-h-[40px] min-w-[40px] px-2.5 rounded-xl flex items-center gap-1.5 text-xs font-medium transition-colors duration-150 disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A72F5] whitespace-nowrap ${
                      isSourcePlaying
                        ? "bg-[#E2ECFF] text-[#3B62E3]"
                        : "text-[#4F5D7A] hover:bg-[#F3F6FD] hover:text-[#1B243B]"
                    }`}
                  >
                    {isSourceLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : isSourcePlaying ? (
                      <Square className="w-3.5 h-3.5 fill-current" />
                    ) : (
                      <Volume2 className="w-4 h-4" />
                    )}
                    <span>{isSourcePlaying ? "หยุด" : "ฟังเสียง"}</span>
                  </button>

                  {sourceText && (
                    <button
                      type="button"
                      onClick={onClear}
                      title="ล้างข้อความ"
                      aria-label="ล้างข้อความ"
                      className="min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center text-[#7A86A1] hover:bg-[#F3F6FD] hover:text-[#1B243B] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A72F5]"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Text Input */}
              <div className="pt-4">
                <label htmlFor="source-text-input" className="sr-only">
                  ข้อความที่ต้องการแปล
                </label>
                <textarea
                  id="source-text-input"
                  value={sourceText}
                  onChange={(e) => onChangeSourceText(e.target.value)}
                  onKeyDown={(e) => {
                    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
                      e.preventDefault();
                      onTranslate();
                    }
                  }}
                  maxLength={3000}
                  placeholder={`พิมพ์ข้อความ${sourceInfo.nameTh}ที่ต้องการแปลที่นี่...`}
                  className="w-full min-h-[170px] sm:min-h-[210px] resize-none bg-transparent text-base sm:text-lg leading-relaxed text-[#1B243B] placeholder:text-[#94A3B8] focus:outline-none"
                />
              </div>
            </div>

            {/* Bottom Controls */}
            <div className="pt-4 mt-3 border-t border-[#EEF2FB] flex items-center justify-between gap-3">
              <span className="text-xs text-[#7A86A1] tabular-nums">
                {sourceText.length.toLocaleString("th-TH")} / 3,000 ตัวอักษร
              </span>

              <button
                type="button"
                disabled={!sourceText.trim() || isTranslating}
                onClick={() => onTranslate()}
                className="min-h-[44px] px-6 py-2.5 rounded-xl bg-[#4A72F5] hover:bg-[#3B62E3] active:scale-[0.99] disabled:bg-[#C7D6FA] disabled:cursor-not-allowed text-white font-semibold text-sm sm:text-base flex items-center justify-center gap-2 transition-all duration-150 shadow-[0_4px_14px_rgba(74,114,245,0.28)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#4A72F5] whitespace-nowrap shrink-0"
              >
                {isTranslating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>กำลังแปล...</span>
                  </>
                ) : (
                  <span>แปลภาษา</span>
                )}
              </button>
            </div>
          </div>

          {/* Target Translation Card */}
          <div
            className={`border rounded-2xl p-4 sm:p-6 shadow-[0_6px_24px_rgba(108,76,224,0.05)] flex flex-col justify-between transition-colors duration-150 ${
              result
                ? "bg-white border-[#DFD8FA]"
                : "bg-[#FAFBFD] border-[#E3E8F8]"
            }`}
          >
            <div>
              {/* Card Header */}
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#EEF2FB]">
                <div className="flex items-center gap-2 text-sm text-[#4F5D7A] min-w-0">
                  <span className="font-semibold text-[#1B243B] truncate">
                    {targetInfo.nameTh}
                  </span>
                  <span aria-hidden="true" className="text-[#CBD5E1]">
                    ·
                  </span>
                  <span className="truncate">{targetInfo.nativeName}</span>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    disabled={!result?.translatedText}
                    onClick={() =>
                      result?.translatedText &&
                      onSpeak(
                        result.translatedText,
                        targetLang,
                        "workspace-target"
                      )
                    }
                    title="ฟังเสียงคำแปล"
                    aria-label="ฟังเสียงคำแปล"
                    className={`min-h-[40px] min-w-[40px] px-2.5 rounded-xl flex items-center gap-1.5 text-xs font-medium transition-colors duration-150 disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6C4CE0] whitespace-nowrap ${
                      isTargetPlaying
                        ? "bg-[#EFEAFF] text-[#6C4CE0]"
                        : "text-[#4F5D7A] hover:bg-[#F5F2FF] hover:text-[#1B243B]"
                    }`}
                  >
                    {isTargetLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : isTargetPlaying ? (
                      <Square className="w-3.5 h-3.5 fill-current" />
                    ) : (
                      <Volume2 className="w-4 h-4" />
                    )}
                    <span>{isTargetPlaying ? "หยุด" : "ฟังเสียง"}</span>
                  </button>

                  <button
                    type="button"
                    disabled={!result?.translatedText}
                    onClick={handleCopy}
                    title="คัดลอกคำแปล"
                    aria-label="คัดลอกคำแปล"
                    className={`min-h-[40px] min-w-[40px] px-2.5 rounded-xl flex items-center gap-1.5 text-xs font-medium transition-colors duration-150 disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6C4CE0] whitespace-nowrap ${
                      copied
                        ? "bg-[#EAF7F0] text-[#15803D]"
                        : "text-[#4F5D7A] hover:bg-[#F5F2FF] hover:text-[#1B243B]"
                    }`}
                  >
                    {copied ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>คัดลอกแล้ว</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        <span>คัดลอก</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    disabled={!result?.translatedText}
                    onClick={onToggleSave}
                    title={
                      isSaved ? "นำออกจากคำศัพท์ที่บันทึก" : "บันทึกคำศัพท์"
                    }
                    aria-label={
                      isSaved ? "นำออกจากคำศัพท์ที่บันทึก" : "บันทึกคำศัพท์"
                    }
                    className={`min-h-[40px] min-w-[40px] px-2.5 rounded-xl flex items-center gap-1.5 text-xs font-medium transition-colors duration-150 disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6C4CE0] whitespace-nowrap ${
                      isSaved
                        ? "bg-[#EFEAFF] text-[#6C4CE0]"
                        : "text-[#4F5D7A] hover:bg-[#F5F2FF] hover:text-[#6C4CE0]"
                    }`}
                  >
                    <Bookmark
                      className={`w-4 h-4 ${isSaved ? "fill-current" : ""}`}
                    />
                    <span className="hidden sm:inline">
                      {isSaved ? "บันทึกแล้ว" : "บันทึก"}
                    </span>
                  </button>
                </div>
              </div>

              {/* Output Area */}
              <div className="pt-4 min-h-[170px] sm:min-h-[210px] flex flex-col justify-between">
                {isTranslating ? (
                  <div className="space-y-3 py-2" aria-live="polite">
                    <div className="h-5 bg-[#EBF1FE] rounded-lg w-4/5 animate-pulse" />
                    <div className="h-5 bg-[#EFEAFF] rounded-lg w-3/5 animate-pulse" />
                    <div className="h-4 bg-[#F1F5F9] rounded-lg w-2/5 animate-pulse mt-4" />
                  </div>
                ) : error ? (
                  <div
                    role="alert"
                    className="p-4 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] text-sm leading-relaxed"
                  >
                    {error}
                  </div>
                ) : result ? (
                  <div className="space-y-3">
                    <p
                      className="text-lg sm:text-xl font-medium leading-relaxed text-[#1B243B] whitespace-pre-wrap break-words"
                      aria-live="polite"
                    >
                      {result.translatedText}
                    </p>

                    {result.phonetic && (
                      <p className="text-sm text-[#4A72F5] leading-relaxed">
                        คำอ่าน: {result.phonetic}
                      </p>
                    )}

                    {result.nuanceNote && (
                      <p className="text-xs sm:text-sm text-[#4F5D7A] pt-3 border-t border-[#EEF2FB] leading-relaxed">
                        {result.nuanceNote}
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="h-full flex items-center justify-center py-10 text-center">
                    <p className="text-sm text-[#8A96B0] max-w-xs leading-relaxed">
                      ผลลัพธ์คำแปลและคำอ่านจะแสดงที่นี่ กด{" "}
                      <span className="font-medium text-[#4F5D7A]">
                        แปลภาษา
                      </span>{" "}
                      หรือกด <span className="font-medium text-[#4F5D7A]">Ctrl + Enter</span>
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Audio Error or Subtle Footer Hint */}
            <div className="pt-4 mt-3 border-t border-[#EEF2FB] flex items-center justify-between gap-3 min-h-[44px]">
              {audioError ? (
                <span className="text-xs text-[#DC2626]">{audioError}</span>
              ) : (
                <span className="text-xs text-[#7A86A1]">
                  {result
                    ? `แปลจาก${sourceInfo.nameTh}เป็น${targetInfo.nameTh}`
                    : "รองรับการฟังเสียงอ่านทั้งต้นฉบับและคำแปล"}
                </span>
              )}

              {result && (
                <button
                  type="button"
                  onClick={onToggleSave}
                  className="sm:hidden text-xs font-medium text-[#6C4CE0] whitespace-nowrap"
                >
                  {isSaved ? "บันทึกในคำศัพท์แล้ว" : "บันทึกคำศัพท์นี้"}
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Quick Starter Phrases */}
      <section aria-label="ตัวอย่างประโยคใช้บ่อย" className="pt-2">
        <div className="flex items-baseline justify-between gap-4 mb-3">
          <h2 className="text-sm font-semibold text-[#1B243B]">
            ประโยคตัวอย่างใน{sourceInfo.nameTh}
          </h2>
          <span className="text-xs text-[#7A86A1]">
            แตะเพื่อใส่ข้อความและแปลทันที
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {STARTER_PHRASES.map((phrase) => {
            const phraseText = phrase.texts[sourceLang];
            return (
              <button
                key={phrase.id}
                type="button"
                onClick={() => {
                  onChangeSourceText(phraseText);
                  onTranslate(phraseText);
                }}
                className="text-left p-3.5 rounded-xl bg-white/80 hover:bg-white border border-[#E3E8F8] hover:border-[#BFD4FF] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A72F5] group"
              >
                <span className="block text-xs font-medium text-[#6C4CE0] mb-1">
                  {phrase.category}
                </span>
                <span className="block text-sm text-[#1B243B] group-hover:text-[#3B62E3] line-clamp-2 leading-snug">
                  {phraseText}
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
