export type LanguageCode = "th" | "zh" | "en" | "ja" | "ko";

export interface LanguageInfo {
  code: LanguageCode;
  nameTh: string;
  nativeName: string;
  shortLabel: string;
  bcp47: string;
  sampleText: string;
}

export const LANGUAGES: LanguageInfo[] = [
  {
    code: "th",
    nameTh: "ไทย",
    nativeName: "ภาษาไทย",
    shortLabel: "TH",
    bcp47: "th-TH",
    sampleText: "สวัสดีครับ วันนี้อากาศดีมาก ยินดีที่ได้รู้จักนะครับ",
  },
  {
    code: "zh",
    nameTh: "จีน",
    nativeName: "中文",
    shortLabel: "ZH",
    bcp47: "zh-CN",
    sampleText: "你好，请问附近有好吃的餐厅吗？",
  },
  {
    code: "en",
    nameTh: "อังกฤษ",
    nativeName: "English",
    shortLabel: "EN",
    bcp47: "en-US",
    sampleText: "Hello! Could you please recommend a quiet cafe nearby?",
  },
  {
    code: "ja",
    nameTh: "ญี่ปุ่น",
    nativeName: "日本語",
    shortLabel: "JA",
    bcp47: "ja-JP",
    sampleText: "こんにちは、駅への行き方を教えていただけますか？",
  },
  {
    code: "ko",
    nameTh: "เกาหลี",
    nativeName: "한국어",
    shortLabel: "KO",
    bcp47: "ko-KR",
    sampleText: "안녕하세요, 오늘 하루도 좋은 시간 보내세요!",
  },
];

export const LANGUAGE_MAP: Record<LanguageCode, LanguageInfo> = LANGUAGES.reduce(
  (acc, item) => {
    acc[item.code] = item;
    return acc;
  },
  {} as Record<LanguageCode, LanguageInfo>
);

export interface TranslationResult {
  translatedText: string;
  phonetic: string;
  nuanceNote: string;
}

export interface TranslationRecord {
  id: string;
  sourceLang: LanguageCode;
  targetLang: LanguageCode;
  sourceText: string;
  translatedText: string;
  phonetic: string;
  nuanceNote: string;
  createdAt: number;
}

export interface SavedVocabItem {
  id: string;
  sourceLang: LanguageCode;
  targetLang: LanguageCode;
  sourceText: string;
  translatedText: string;
  phonetic: string;
  nuanceNote: string;
  savedAt: number;
}

export type ActiveTab = "translate" | "history" | "saved";

export interface StarterPhrase {
  id: string;
  category: string;
  texts: Record<LanguageCode, string>;
}

export const STARTER_PHRASES: StarterPhrase[] = [
  {
    id: "greeting",
    category: "ทักทาย",
    texts: {
      th: "สวัสดี ยินดีที่ได้รู้จัก",
      zh: "你好，很高兴认识你",
      en: "Hello, nice to meet you",
      ja: "こんにちは、はじめまして",
      ko: "안녕하세요, 만나서 반갑습니다",
    },
  },
  {
    id: "thanks",
    category: "ขอบคุณ",
    texts: {
      th: "ขอบคุณมากสำหรับความช่วยเหลือ",
      zh: "非常感谢你的帮助",
      en: "Thank you very much for your help",
      ja: "助けていただき、ありがとうございます",
      ko: "도와주셔서 정말 감사합니다",
    },
  },
  {
    id: "travel",
    category: "เดินทาง",
    texts: {
      th: "สถานีรถไฟที่ใกล้ที่สุดอยู่ที่ไหนครับ?",
      zh: "请问最近的地铁站在哪里？",
      en: "Where is the nearest train station?",
      ja: "一番近い駅はどこですか？",
      ko: "가장 가까운 역이 어디에 있나요?",
    },
  },
  {
    id: "dining",
    category: "ร้านอาหาร",
    texts: {
      th: "ขอเมนูอาหารและน้ำดื่มหน่อยครับ",
      zh: "请给我菜单和一杯水",
      en: "Could I have the menu and a glass of water, please?",
      ja: "メニューとお水をいただけますか？",
      ko: "메뉴판과 물 한 잔 주시겠어요?",
    },
  },
];
