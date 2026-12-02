/**
 * "Dictation in <language>" pages. Speech recognition runs on multilingual
 * models (cloud, or Whisper on your Mac), so these languages work for
 * dictation, meetings and answers. Notes are limited to what's true.
 */
export type Language = {
  slug: string;
  name: string;
  native: string;
  code: string;
  note: string;
};

export const languages: Language[] = [
  { slug: "spanish", name: "Spanish", native: "Español", code: "es", note: "Accents and punctuation such as ¿ and ¡ are written correctly, for Spain and Latin America alike." },
  { slug: "french", name: "French", native: "Français", code: "fr", note: "Accents, elisions and French spacing before punctuation are handled for you." },
  { slug: "german", name: "German", native: "Deutsch", code: "de", note: "Compound nouns and capitalised nouns come out the way they're written, not split apart." },
  { slug: "portuguese", name: "Portuguese", native: "Português", code: "pt", note: "Works for Brazilian and European Portuguese, with accents and cedillas." },
  { slug: "italian", name: "Italian", native: "Italiano", code: "it", note: "Accented vowels and apostrophes are written correctly." },
  { slug: "dutch", name: "Dutch", native: "Nederlands", code: "nl", note: "Compound words and Dutch spelling are kept intact." },
  { slug: "hindi", name: "Hindi", native: "हिन्दी", code: "hi", note: "Written in Devanagari. Mixing Hindi and English in one sentence (Hinglish) is common, and English work terms stay in English." },
  { slug: "bengali", name: "Bengali", native: "বাংলা", code: "bn", note: "Written in Bengali script; English names and product terms are kept as spoken." },
  { slug: "tamil", name: "Tamil", native: "தமிழ்", code: "ta", note: "Written in Tamil script; English words you mix in stay in English." },
  { slug: "telugu", name: "Telugu", native: "తెలుగు", code: "te", note: "Written in Telugu script; English work terms are kept as spoken." },
  { slug: "marathi", name: "Marathi", native: "मराठी", code: "mr", note: "Written in Devanagari, with English terms kept as spoken." },
  { slug: "urdu", name: "Urdu", native: "اردو", code: "ur", note: "Written right-to-left in Urdu script." },
  { slug: "arabic", name: "Arabic", native: "العربية", code: "ar", note: "Written right-to-left. Modern Standard Arabic works best; strong dialects may need more corrections." },
  { slug: "hebrew", name: "Hebrew", native: "עברית", code: "he", note: "Written right-to-left in Hebrew script." },
  { slug: "turkish", name: "Turkish", native: "Türkçe", code: "tr", note: "Turkish characters such as ğ, ş and ı are written correctly." },
  { slug: "russian", name: "Russian", native: "Русский", code: "ru", note: "Written in Cyrillic, with Latin-script product names kept as spoken." },
  { slug: "ukrainian", name: "Ukrainian", native: "Українська", code: "uk", note: "Written in Ukrainian Cyrillic, including ї, є and ґ." },
  { slug: "polish", name: "Polish", native: "Polski", code: "pl", note: "Diacritics such as ą, ę, ł and ż are written correctly." },
  { slug: "czech", name: "Czech", native: "Čeština", code: "cs", note: "Háčeks and čárky are written correctly." },
  { slug: "swedish", name: "Swedish", native: "Svenska", code: "sv", note: "å, ä and ö are written correctly." },
  { slug: "norwegian", name: "Norwegian", native: "Norsk", code: "no", note: "Written in Bokmål by default." },
  { slug: "danish", name: "Danish", native: "Dansk", code: "da", note: "æ, ø and å are written correctly." },
  { slug: "finnish", name: "Finnish", native: "Suomi", code: "fi", note: "Long compound words are kept intact." },
  { slug: "greek", name: "Greek", native: "Ελληνικά", code: "el", note: "Written in Greek script with accents." },
  { slug: "romanian", name: "Romanian", native: "Română", code: "ro", note: "ă, â, î, ș and ț are written correctly." },
  { slug: "japanese", name: "Japanese", native: "日本語", code: "ja", note: "Written in a natural mix of kanji, hiragana and katakana, with Japanese punctuation." },
  { slug: "korean", name: "Korean", native: "한국어", code: "ko", note: "Written in Hangul with natural spacing." },
  { slug: "mandarin-chinese", name: "Mandarin Chinese", native: "中文", code: "zh", note: "Written in Chinese characters with full-width punctuation." },
  { slug: "vietnamese", name: "Vietnamese", native: "Tiếng Việt", code: "vi", note: "Tone marks are written correctly." },
  { slug: "thai", name: "Thai", native: "ไทย", code: "th", note: "Written in Thai script." },
  { slug: "indonesian", name: "Indonesian", native: "Bahasa Indonesia", code: "id", note: "English business terms mixed into Indonesian are kept as spoken." },
  { slug: "malay", name: "Malay", native: "Bahasa Melayu", code: "ms", note: "English terms mixed in are kept as spoken." },
  { slug: "filipino", name: "Filipino (Tagalog)", native: "Filipino", code: "tl", note: "Taglish — mixing Tagalog and English — is common and kept as spoken." },
  { slug: "english", name: "English", native: "English", code: "en", note: "The most tuned language: on-device filler removal, spoken punctuation and “scratch that” corrections all run locally and free." },
];

export function getLanguage(slug: string) {
  return languages.find((l) => l.slug === slug);
}
