import {
  ArrowRight,
  BookmarkX,
  Check,
  Copy,
  Loader2,
  Search,
  Square,
  Volume2,
} from "lucide-react";
import { useMemo, useState } from "react";
import {
  LANGUAGE_MAP,
  LANGUAGES,
  LanguageCode,
  SavedVocabItem,
} from "../types/translator";

interface SavedVocabViewProps {
  savedItems: SavedVocabItem[];
  playingKey: string | null;
  loadingAudioKey: string | null;
  onRemoveSaved: (id: string) => void;
  onLoadSaved: (item: SavedVocabItem) => void;
  onSpeak: (text: string, lang: LanguageCode, key: string) => void;
  onGoToTranslate: () => void;
}

export function SavedVocabView({
  savedItems,
  playingKey,
  loadingAudioKey,
  onRemoveSaved,
  onLoadSaved,
  onSpeak,
  onGoToTranslate,
}: SavedVocabViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [langFilter, setLangFilter] = useState<LanguageCode | "all">("all");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return savedItems.filter((item) => {
      const matchesLang =
        langFilter === "all" ||
        item.sourceLang === langFilter ||
        item.targetLang === langFilter;
      if (!matchesLang) return false;
      if (!q) return true;
      return (
        item.sourceText.toLowerCase().includes(q) ||
        item.translatedText.toLowerCase().includes(q) ||
        item.phonetic.toLowerCase().includes(q)
      );
    });
  }, [savedItems, langFilter, searchQuery]);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // Ignore copy errors
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#1B243B]">
          คำศัพท์ที่บันทึกไว้
        </h1>
        <p className="mt-1 text-sm text-[#4F5D7A] tabular-nums">
          คลังคำศัพท์และประโยคโปรดของคุณ ({savedItems.length} รายการ)
        </p>
      </div>

      {/* Search & Language Filter Bar */}
      {savedItems.length > 0 && (
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#7A86A1] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ค้นหาคำศัพท์ที่บันทึกไว้..."
              className="w-full min-h-[44px] pl-10 pr-4 py-2 bg-white border border-[#E3E8F8] rounded-xl text-sm text-[#1B243B] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#6C4CE0]"
            />
          </div>

          <div className="flex items-center gap-1 p-1 bg-white border border-[#E3E8F8] rounded-xl overflow-x-auto">
            <button
              type="button"
              onClick={() => setLangFilter("all")}
              className={`min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors ${
                langFilter === "all"
                  ? "bg-[#EFEAFF] text-[#6C4CE0]"
                  : "text-[#4F5D7A] hover:text-[#1B243B]"
              }`}
            >
              ทั้งหมด
            </button>
            {LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                type="button"
                onClick={() => setLangFilter(lang.code)}
                className={`min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors ${
                  langFilter === lang.code
                    ? "bg-[#EFEAFF] text-[#6C4CE0]"
                    : "text-[#4F5D7A] hover:text-[#1B243B]"
                }`}
              >
                {lang.nameTh}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {savedItems.length === 0 ? (
        <div className="bg-white border border-[#E3E8F8] rounded-2xl p-10 text-center space-y-4">
          <p className="text-base font-semibold text-[#1B243B]">
            ยังไม่มีคำศัพท์ที่บันทึกไว้
          </p>
          <p className="text-sm text-[#4F5D7A] max-w-md mx-auto">
            เมื่อแปลคำศัพท์หรือประโยคที่ต้องการเก็บไว้ทบทวน สามารถกดปุ่ม{" "}
            <span className="font-medium text-[#6C4CE0]">บันทึก</span>{" "}
            บนกล่องคำแปลเพื่อเพิ่มเข้าคลังคำศัพท์นี้ได้ทันที
          </p>
          <button
            type="button"
            onClick={onGoToTranslate}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#6C4CE0] hover:bg-[#5B3BD1] text-white text-sm font-medium transition-colors"
          >
            เริ่มแปลและบันทึกคำศัพท์
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white border border-[#E3E8F8] rounded-2xl p-8 text-center">
          <p className="text-sm text-[#4F5D7A]">
            ไม่พบคำศัพท์ที่ตรงกับเงื่อนไขการค้นหา
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((item) => {
            const srcAudioKey = `saved-src-${item.id}`;
            const tgtAudioKey = `saved-tgt-${item.id}`;
            const isSrcPlaying = playingKey === srcAudioKey;
            const isSrcLoading = loadingAudioKey === srcAudioKey;
            const isTgtPlaying = playingKey === tgtAudioKey;
            const isTgtLoading = loadingAudioKey === tgtAudioKey;

            return (
              <article
                key={item.id}
                className="bg-white border border-[#E3E8F8] hover:border-[#CFC4FA] rounded-2xl p-5 flex flex-col justify-between gap-4 transition-colors duration-150"
              >
                <div className="space-y-3">
                  {/* Top Metadata + Remove */}
                  <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#EEF2FB]">
                    <div className="flex items-center gap-2 text-xs text-[#64748B]">
                      <span className="font-medium text-[#3B62E3]">
                        {LANGUAGE_MAP[item.sourceLang].nameTh}
                      </span>
                      <ArrowRight className="w-3 h-3 text-[#94A3B8]" />
                      <span className="font-medium text-[#6C4CE0]">
                        {LANGUAGE_MAP[item.targetLang].nameTh}
                      </span>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onLoadSaved(item)}
                        className="min-h-[36px] px-2.5 rounded-lg text-xs font-medium text-[#3B62E3] hover:bg-[#EEF4FF] transition-colors whitespace-nowrap"
                      >
                        เปิดดู
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCopy(item.id, item.translatedText)}
                        title="คัดลอกคำแปล"
                        aria-label="คัดลอกคำแปล"
                        className="min-h-[36px] min-w-[36px] rounded-lg flex items-center justify-center text-[#7A86A1] hover:bg-[#F3F6FD] hover:text-[#1B243B] transition-colors"
                      >
                        {copiedId === item.id ? (
                          <Check className="w-4 h-4 text-[#15803D]" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveSaved(item.id)}
                        title="นำออกจากคำศัพท์ที่บันทึก"
                        aria-label="นำออกจากคำศัพท์ที่บันทึก"
                        className="min-h-[36px] min-w-[36px] rounded-lg flex items-center justify-center text-[#7A86A1] hover:bg-[#FEF2F2] hover:text-[#DC2626] transition-colors"
                      >
                        <BookmarkX className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Target Word & Phonetic */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <h3 className="text-lg font-semibold text-[#1B243B] leading-snug break-words">
                        {item.translatedText}
                      </h3>
                      {item.phonetic && (
                        <p className="text-xs sm:text-sm text-[#4A72F5] break-words">
                          {item.phonetic}
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        onSpeak(
                          item.translatedText,
                          item.targetLang,
                          tgtAudioKey
                        )
                      }
                      title="ฟังเสียงคำแปล"
                      aria-label="ฟังเสียงคำแปล"
                      className={`min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                        isTgtPlaying
                          ? "bg-[#EFEAFF] text-[#6C4CE0]"
                          : "bg-[#F6F3FF] text-[#6C4CE0] hover:bg-[#EAE3FF]"
                      }`}
                    >
                      {isTgtLoading ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : isTgtPlaying ? (
                        <Square className="w-3.5 h-3.5 fill-current" />
                      ) : (
                        <Volume2 className="w-4 h-4" />
                      )}
                    </button>
                  </div>

                  {/* Source Meaning */}
                  <div className="flex items-start justify-between gap-3 pt-2 border-t border-[#F1F5F9]">
                    <p className="text-sm text-[#4F5D7A] leading-relaxed break-words">
                      {item.sourceText}
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        onSpeak(item.sourceText, item.sourceLang, srcAudioKey)
                      }
                      title="ฟังเสียงต้นฉบับ"
                      aria-label="ฟังเสียงต้นฉบับ"
                      className={`min-h-[36px] min-w-[36px] rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                        isSrcPlaying
                          ? "bg-[#E2ECFF] text-[#3B62E3]"
                          : "text-[#7A86A1] hover:bg-[#F3F6FD] hover:text-[#1B243B]"
                      }`}
                    >
                      {isSrcLoading ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : isSrcPlaying ? (
                        <Square className="w-3.5 h-3.5 fill-current" />
                      ) : (
                        <Volume2 className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                {item.nuanceNote && (
                  <p className="text-xs text-[#64748B] pt-2 border-t border-[#F1F5F9] leading-relaxed">
                    {item.nuanceNote}
                  </p>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
