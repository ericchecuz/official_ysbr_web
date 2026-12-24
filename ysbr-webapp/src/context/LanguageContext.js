import { createContext } from "react";

// Il contesto della lingua sta in un file a sé, separato dal provider
// (LanguageProvider.jsx) e dall'hook (hooks/useLanguage.js): così, in sviluppo,
// modificarli non crea un secondo contesto scollegato dai componenti già sullo
// schermo ("useLanguage must be used within a LanguageProvider")
export const LanguageContext = createContext(null);
