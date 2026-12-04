import { ActiveTab } from "../types/translator";

interface HeaderProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  historyCount: number;
  savedCount: number;
  onPrimaryAction: () => void;
  primaryActionLabel: string;
}

export function Header({
  activeTab,
  onSelectTab,
  historyCount,
  savedCount,
  onPrimaryAction,
  primaryActionLabel,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-white/85 backdrop-blur-md border-b border-[#E3E8F8]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Brand icon & single-line wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab("translate")}
          className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A72F5] rounded-lg py-1"
        >
          <svg
            width="32"
            height="32"
            viewBox="0 0 32 32"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect x="2" y="4" width="18" height="18" rx="6" fill="#DCEBFF" />
            <rect
              x="12"
              y="10"
              width="18"
              height="18"
              rx="6"
              fill="#E7DFFF"
              stroke="#FFFFFF"
              strokeWidth="1.5"
            />
            <path
              d="M7.5 11.5H14.5M11 9.5V11.5M9 11.5C9.5 14 11.2 15.6 13 16.5M13 11.5C12.3 13.7 10.6 15.5 8.5 16.5"
              stroke="#3B62E3"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M17.5 22.5L21 14.5L24.5 22.5M18.6 20H23.4"
              stroke="#6C4CE0"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="text-lg font-bold tracking-tight text-[#1B243B] whitespace-nowrap shrink-0">
            LumiTranslate
          </span>
        </button>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="เมนูหลัก"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          <button
            type="button"
            onClick={() => onSelectTab("translate")}
            className={`relative py-2 whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A72F5] rounded ${
              activeTab === "translate"
                ? "text-[#3B62E3] font-semibold"
                : "text-[#4F5D7A] hover:text-[#1B243B]"
            }`}
          >
            แปลภาษา
            {activeTab === "translate" && (
              <span className="absolute left-0 right-0 -bottom-[17px] h-0.5 bg-[#4A72F5] rounded-full" />
            )}
          </button>

          <button
            type="button"
            onClick={() => onSelectTab("history")}
            className={`relative py-2 whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A72F5] rounded ${
              activeTab === "history"
                ? "text-[#3B62E3] font-semibold"
                : "text-[#4F5D7A] hover:text-[#1B243B]"
            }`}
          >
            ประวัติการแปล
            {historyCount > 0 && (
              <span className="ml-1.5 text-xs text-[#7A86A1] tabular-nums font-normal">
                ({historyCount})
              </span>
            )}
            {activeTab === "history" && (
              <span className="absolute left-0 right-0 -bottom-[17px] h-0.5 bg-[#4A72F5] rounded-full" />
            )}
          </button>

          <button
            type="button"
            onClick={() => onSelectTab("saved")}
            className={`relative py-2 whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A72F5] rounded ${
              activeTab === "saved"
                ? "text-[#3B62E3] font-semibold"
                : "text-[#4F5D7A] hover:text-[#1B243B]"
            }`}
          >
            คำศัพท์ที่บันทึก
            {savedCount > 0 && (
              <span className="ml-1.5 text-xs text-[#7A86A1] tabular-nums font-normal">
                ({savedCount})
              </span>
            )}
            {activeTab === "saved" && (
              <span className="absolute left-0 right-0 -bottom-[17px] h-0.5 bg-[#4A72F5] rounded-full" />
            )}
          </button>
        </nav>

        {/* Zone 3: Single primary contextual action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onPrimaryAction}
            className="min-h-[40px] px-4 py-2 text-xs sm:text-sm font-medium text-[#3B62E3] bg-[#EEF4FF] hover:bg-[#E1ECFF] border border-[#D4E3FF] rounded-xl transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A72F5]"
          >
            {primaryActionLabel}
          </button>
        </div>
      </div>
    </header>
  );
}
