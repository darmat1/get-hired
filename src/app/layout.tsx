import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Lora, Work_Sans } from "next/font/google";
import { headers, cookies } from "next/headers";
import "./globals.scss";
import { AuthProvider } from "@/components/providers/auth-provider";
import { LanguageProvider, type Language } from "@/lib/translations";
import { Footer } from "@/components/layout/footer";
import { AIKeyWarning } from "@/components/layout/ai-key-warning";
import { Header } from "@/components/layout/header";
import { getBaseUrl } from "@/lib/i18n-config";
import Script from "next/script";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { CookieConsent } from "@/components/layout/cookie-consent";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});
const lora = Lora({ variable: "--font-lora", subsets: ["latin"], weight: ["500", "600", "700"] });
const workSans = Work_Sans({ variable: "--font-work-sans", subsets: ["latin"], weight: ["400", "500", "600", "700"] });

const SITE_URL = getBaseUrl();
const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID;
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "GetHired - AI Career Agent & Resume Tailor",
    template: "%s | GetHired",
  },
  description:
    "Personal AI Career Agent that adapts your experience to any job description in 30 seconds. LinkedIn import and fact-based cover letters.",
  keywords: [
    "AI Resume Builder",
    "LinkedIn to Resume",
    "ATS Resume Optimization",
    "AI Cover Letter Generator",
  ],
  authors: [{ name: "GetHired Team" }],
  openGraph: {
    type: "website",
    siteName: "GetHired",
    title: "GetHired - Stop guessing what recruiters want",
    description:
      "Tailor your resume to any job description using AI in seconds.",
    images: [{ url: "/og-image.png" }],
  },
  alternates: {
    types: {
      "application/rss+xml": "https://gethired.work/feed.xml",
    },
  },
  icons: {
    icon: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#221A15",
  width: "device-width",
  initialScale: 1,
};

const themeScript = `(function(){try{const t=localStorage.getItem('get-hired-theme'); if(t==='dark'){ document.documentElement.classList.add('dark'); } else { document.documentElement.classList.remove('dark'); } }catch(e){}})();`;

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const headerList = await headers();
  const cookieStore = await cookies();

  // Detect locale from header (set by proxy) or cookie
  const headerLocale = headerList.get("x-locale");
  const cookieLocale = cookieStore.get("NEXT_LOCALE")?.value;

  const locale = (headerLocale || cookieLocale || "en") as Language;

  return (
    // translate="no": browser auto-translate rewrites text nodes and crashes React (insertBefore).
    <html lang={locale} translate="no" suppressHydrationWarning>
      <head>
        <meta name="google" content="notranslate" />
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${lora.variable} ${workSans.variable} antialiased`}
      >
        <noscript>
          <iframe
            src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>

        <Script
          id="gtm-script"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
              new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
              j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
              'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
              })(window,document,'script','dataLayer', '${GTM_ID}');
            `,
          }}
        />
        <AuthProvider>
          <LanguageProvider initialLanguage={locale}>
            <AIKeyWarning />
            {children}
            <Footer />
            <CookieConsent />
          </LanguageProvider>
          <Analytics />
          <SpeedInsights />
        </AuthProvider>
      </body>
    </html>
  );
}
