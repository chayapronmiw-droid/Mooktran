import { Bookmark, Clock, Languages } from "lucide-react";
import { ActiveTab } from "../types/translator";

interface MobileBottomNavProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  historyCount: number;
  savedCount: number;
}

export function MobileBottomNav({
  activeTab,
  onSelectTab,
  historyCount,
  savedCount,
}: MobileBottomNavProps) {
  return (
    <nav
      aria-label="แถบนำทางมือถือ"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-14 bg-white/95 backdrop-blur-md border-t border-[#E3E8F8] px-2"
    >
      <div className="grid grid-cols-3 h-full items-center max-w-md mx-auto">
        <button
          type="button"
          onClick={() => onSelectTab("translate")}
          className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 rounded-lg transition-colors duration-150 ${
            activeTab === "translate"
              ? "text-[#3B62E3] font-semibold"
              : "text-[#64748B]"
          }`}
        >
          <Languages className="w-5 h-5" />
          <span className="text-[11px] leading-none whitespace-nowrap">
            แปลภาษา
          </span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab("history")}
          className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 rounded-lg transition-colors duration-150 ${
            activeTab === "history"
              ? "text-[#3B62E3] font-semibold"
              : "text-[#64748B]"
          }`}
        >
          <Clock className="w-5 h-5" />
          <span className="text-[11px] leading-none whitespace-nowrap tabular-nums">
            ประวัติ{historyCount > 0 ? ` (${historyCount})` : ""}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab("saved")}
          className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 rounded-lg transition-colors duration-150 ${
            activeTab === "saved"
              ? "text-[#6C4CE0] font-semibold"
              : "text-[#64748B]"
          }`}
        >
          <Bookmark className="w-5 h-5" />
          <span className="text-[11px] leading-none whitespace-nowrap tabular-nums">
            คำศัพท์{savedCount > 0 ? ` (${savedCount})` : ""}
          </span>
        </button>
      </div>
    </nav>
  );
}
