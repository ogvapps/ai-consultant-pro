import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Navigation } from "@/components/navigation";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://aiconsultant-pro.vercel.app"),
  title: {
    template: "%s | AIConsultant Pro",
    default: "AIConsultant Pro - AI Digital Transformation",
  },
  description: "Generate comprehensive digital transformation audits, roadmaps, and tech stack recommendations in seconds with AI.",
  keywords: ["AI", "Consulting", "Digital Transformation", "Audit", "Strategy", "Gemini"],
  authors: [{ name: "AI Consultant Team" }],
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://aiconsultant-pro.vercel.app",
    siteName: "AIConsultant Pro",
    title: "AIConsultant Pro - AI Digital Transformation",
    description: "Automate your digital strategy audits with AI.",
    images: [
      {
        url: "/og-image.png", // We don't have this image yet satisfy the type
        width: 1200,
        height: 630,
        alt: "AIConsultant Pro Dashboard",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "AIConsultant Pro",
    description: "Automate your digital strategy audits with AI.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-screen bg-background text-foreground`}
      >
        <Navigation />
        <main className="container mx-auto px-4 py-8">
          {children}
        </main>
      </body>
    </html>
  );
}
