import { useContext } from "react";
import { LanguageContext } from "../context/LanguageContext";

// Lingua attuale, cambio lingua e testi tradotti: { lang, changeLang, t }
export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}
