import {
  ArrowRight,
  Bookmark,
  Check,
  Copy,
  Loader2,
  Search,
  Square,
  Trash2,
  Volume2,
} from "lucide-react";
import { useMemo, useState } from "react";
import {
  LANGUAGE_MAP,
  LANGUAGES,
  LanguageCode,
  TranslationRecord,
} from "../types/translator";

interface HistoryViewProps {
  history: TranslationRecord[];
  savedKeys: Set<string>;
  playingKey: string | null;
  loadingAudioKey: string | null;
  onLoadRecord: (record: TranslationRecord) => void;
  onDeleteRecord: (id: string) => void;
  onClearAll: () => void;
  onToggleSaveRecord: (record: TranslationRecord) => void;
  onSpeak: (text: string, lang: LanguageCode, key: string) => void;
  onGoToTranslate: () => void;
}

function formatThaiTime(timestamp: number): string {
  try {
    return new Intl.DateTimeFormat("th-TH", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(timestamp));
  } catch {
    return "";
  }
}

export function HistoryView({
  history,
  savedKeys,
  playingKey,
  loadingAudioKey,
  onLoadRecord,
  onDeleteRecord,
  onClearAll,
  onToggleSaveRecord,
  onSpeak,
  onGoToTranslate,
}: HistoryViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [langFilter, setLangFilter] = useState<LanguageCode | "all">("all");
  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return history.filter((item) => {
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
  }, [history, langFilter, searchQuery]);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // Ignore copy error
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#1B243B]">
            ประวัติการแปล
          </h1>
          <p className="mt-1 text-sm text-[#4F5D7A] tabular-nums">
            บันทึกการแปลล่าสุด {history.length} รายการบนอุปกรณ์ของคุณ
          </p>
        </div>

        {history.length > 0 && (
          <div className="flex items-center gap-2 shrink-0">
            {confirmClearAll ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    onClearAll();
                    setConfirmClearAll(false);
                  }}
                  className="min-h-[40px] px-3.5 py-2 text-xs font-semibold rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white transition-colors whitespace-nowrap"
                >
                  ยืนยันลบทั้งหมด
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClearAll(false)}
                  className="min-h-[40px] px-3.5 py-2 text-xs font-medium rounded-xl bg-white border border-[#E3E8F8] text-[#4F5D7A] hover:text-[#1B243B] transition-colors whitespace-nowrap"
                >
                  ยกเลิก
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClearAll(true)}
                className="min-h-[40px] px-3.5 py-2 text-xs font-medium rounded-xl bg-white border border-[#E3E8F8] text-[#4F5D7A] hover:text-[#DC2626] hover:border-[#FECACA] flex items-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>ลบประวัติทั้งหมด</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Search & Language Filters */}
      {history.length > 0 && (
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#7A86A1] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ค้นหาคำศัพท์หรือประโยคในประวัติ..."
              className="w-full min-h-[44px] pl-10 pr-4 py-2 bg-white border border-[#E3E8F8] rounded-xl text-sm text-[#1B243B] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#4A72F5]"
            />
          </div>

          <div className="flex items-center gap-1 p-1 bg-white border border-[#E3E8F8] rounded-xl overflow-x-auto">
            <button
              type="button"
              onClick={() => setLangFilter("all")}
              className={`min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors ${
                langFilter === "all"
                  ? "bg-[#EEF4FF] text-[#3B62E3]"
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
                    ? "bg-[#EEF4FF] text-[#3B62E3]"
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
      {history.length === 0 ? (
        <div className="bg-white border border-[#E3E8F8] rounded-2xl p-10 text-center space-y-4">
          <p className="text-base font-semibold text-[#1B243B]">
            ยังไม่มีประวัติการแปล
          </p>
          <p className="text-sm text-[#4F5D7A] max-w-md mx-auto">
            เมื่อคุณแปลข้อความในหน้าแรก ระบบจะบันทึกประวัติไว้ให้อัตโนมัติเพื่อให้กลับมาเปิดดูหรือฟังเสียงซ้ำได้สะดวก
          </p>
          <button
            type="button"
            onClick={onGoToTranslate}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#4A72F5] hover:bg-[#3B62E3] text-white text-sm font-medium transition-colors"
          >
            ไปหน้าแปลภาษา
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white border border-[#E3E8F8] rounded-2xl p-8 text-center">
          <p className="text-sm text-[#4F5D7A]">
            ไม่พบรายการที่ตรงกับคำค้นหาของคุณ
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => {
            const pairKey = `${item.sourceLang}:${item.targetLang}:${item.sourceText.trim()}`;
            const isSaved = savedKeys.has(pairKey);
            const srcAudioKey = `history-src-${item.id}`;
            const tgtAudioKey = `history-tgt-${item.id}`;
            const isSrcPlaying = playingKey === srcAudioKey;
            const isSrcLoading = loadingAudioKey === srcAudioKey;
            const isTgtPlaying = playingKey === tgtAudioKey;
            const isTgtLoading = loadingAudioKey === tgtAudioKey;

            return (
              <article
                key={item.id}
                className="bg-white border border-[#E3E8F8] hover:border-[#C7D6FA] rounded-2xl p-4 sm:p-5 transition-colors duration-150"
              >
                {/* Unboxed Metadata + Actions */}
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#EEF2FB]">
                  <div className="flex items-center gap-2 text-xs text-[#64748B] tabular-nums">
                    <span className="font-medium text-[#3B62E3]">
                      {LANGUAGE_MAP[item.sourceLang].nameTh}
                    </span>
                    <ArrowRight className="w-3 h-3 text-[#94A3B8]" />
                    <span className="font-medium text-[#6C4CE0]">
                      {LANGUAGE_MAP[item.targetLang].nameTh}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{formatThaiTime(item.createdAt)}</span>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onLoadRecord(item)}
                      className="min-h-[36px] px-2.5 rounded-lg text-xs font-medium text-[#3B62E3] hover:bg-[#EEF4FF] transition-colors whitespace-nowrap"
                    >
                      เปิดในหน้าแปล
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleSaveRecord(item)}
                      title={isSaved ? "นำออกจากคำศัพท์ที่บันทึก" : "บันทึกคำศัพท์"}
                      aria-label={
                        isSaved ? "นำออกจากคำศัพท์ที่บันทึก" : "บันทึกคำศัพท์"
                      }
                      className={`min-h-[36px] min-w-[36px] rounded-lg flex items-center justify-center transition-colors ${
                        isSaved
                          ? "text-[#6C4CE0] bg-[#F4F0FF]"
                          : "text-[#7A86A1] hover:bg-[#F4F0FF] hover:text-[#6C4CE0]"
                      }`}
                    >
                      <Bookmark
                        className={`w-4 h-4 ${isSaved ? "fill-current" : ""}`}
                      />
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
                      onClick={() => onDeleteRecord(item.id)}
                      title="ลบรายการนี้"
                      aria-label="ลบรายการนี้"
                      className="min-h-[36px] min-w-[36px] rounded-lg flex items-center justify-center text-[#7A86A1] hover:bg-[#FEF2F2] hover:text-[#DC2626] transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Source & Translation Content */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm sm:text-base text-[#4F5D7A] leading-relaxed break-words">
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

                  <div className="flex items-start justify-between gap-3 md:pl-4 md:border-l md:border-[#EEF2FB]">
                    <div className="space-y-1 min-w-0">
                      <p className="text-sm sm:text-base font-medium text-[#1B243B] leading-relaxed break-words">
                        {item.translatedText}
                      </p>
                      {item.phonetic && (
                        <p className="text-xs text-[#4A72F5] break-words">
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
                      className={`min-h-[36px] min-w-[36px] rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                        isTgtPlaying
                          ? "bg-[#EFEAFF] text-[#6C4CE0]"
                          : "text-[#7A86A1] hover:bg-[#F5F2FF] hover:text-[#6C4CE0]"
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
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
