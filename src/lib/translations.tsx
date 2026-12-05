"use client";

import {
  createContext,
  useContext,
  ReactNode,
  useState,
  useEffect,
} from "react";
import { translations } from "./translations-data";

export type Language = "en" | "uk" | "ru";

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(
  undefined,
);

import { useRouter } from "next/navigation";

export function LanguageProvider({
  children,
  initialLanguage = "en",
}: {
  children: ReactNode;
  initialLanguage: Language;
}) {
  const [language, setLanguageState] = useState<Language>(initialLanguage);
  const router = useRouter();

  // Keep state in sync with server-provided prop
  useEffect(() => {
    setLanguageState(initialLanguage);
  }, [initialLanguage]);

  const setLanguage = (newLang: Language) => {
    const currentPath = window.location.pathname;
    const searchParams = window.location.search;

    const segments = currentPath.split("/").filter(Boolean);

    const localesToClean = ["uk", "ru", "en"];

    while (
      segments.length > 0 &&
      localesToClean.includes(segments[0].toLowerCase())
    ) {
      segments.shift();
    }

    const cleanPath = segments.join("/");

    let newPath = "";
    if (newLang === "en") {
      newPath = cleanPath ? `/${cleanPath}` : "/";
    } else {
      newPath = cleanPath ? `/${newLang}/${cleanPath}` : `/${newLang}`;
    }

    const fullPath = newPath + searchParams;

    document.cookie = `NEXT_LOCALE=${newLang}; Path=/; max-age=31536000; sameSite=lax`;

    // Update state immediately for fast feedback
    setLanguageState(newLang);

    // Use window.location.href for a clean full page transition to the new localized URL.
    // This is better for SEO and ensures the server sees the correct cookie/URL segment immediately.
    window.location.href = fullPath;
  };

  const t = (key: string): string => {
    const translation = translations[key];
    return translation ? translation[language] || translation["en"] : key;
  };

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  // Cleanup stale language keys from localStorage
  useEffect(() => {
    const staleKeys = ["cv-maker-language", "selectedLanguage", "i18nextLng"];
    staleKeys.forEach((key) => {
      if (localStorage.getItem(key)) {
        localStorage.removeItem(key);
      }
    });
  }, []);

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

// For pages Next may render without the root layout (404 on a bogus server action).
export function EnsureLanguageProvider({ children }: { children: ReactNode }) {
  if (useContext(LanguageContext)) return <>{children}</>;
  return <LanguageProvider initialLanguage="en">{children}</LanguageProvider>;
}

export function useTranslation() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error("useTranslation must be used within a LanguageProvider");
  }
  return context;
}
