import type { Metadata } from "next";
import { Noto_Sans_JP_Sans_JP, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/lib/supabase/auth";
import { QueryProvider } from "@/lib/providers/QueryProvider";
import EnvironmentValidator from "@/components/EnvironmentValidator";

// Japanese-optimized fonts
const notoSansJP = Noto_Sans_JP({
  variable: "--font-noto-sans-jp",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

const jetBrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "SalonX 管理ポータル",
  description: "日本のサロン管理システム - お客様とスタッフの総合管理",
  keywords: ["サロン", "管理", "予約", "お客様", "美容室", "システム"],
  authors: [{ name: "SalonX Team" }],
  creator: "SalonX",
  publisher: "SalonX",
  robots: "noindex, nofollow", // Admin portal should not be indexed
  icons: {
    icon: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
  openGraph: {
    type: "website",
    locale: "ja_JP",
    title: "SalonX 管理ポータル",
    description: "日本のサロン管理システム",
    siteName: "SalonX",
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja" dir="ltr">
      <head>
        <meta charSet="utf-8" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body
        className={`${notoSansJP.variable} ${jetBrainsMono.variable} font-sans antialiased min-h-screen bg-background text-foreground`}
        suppressHydrationWarning
      >
        <EnvironmentValidator>
          <AuthProvider>
            <QueryProvider>
              <div id="root">
                {children}
              </div>
              <div id="modal-root" />
              <div id="toast-root" />
            </QueryProvider>
          </AuthProvider>
        </EnvironmentValidator>
      </body>
    </html>
  );
}
