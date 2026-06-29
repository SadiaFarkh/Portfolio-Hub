import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import ClientWrapper from "@/components/ClientWrapper";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ServiceHub - Premium Local Service Marketplace",
  description: "Find and book verified local electricians, plumbers, AC technicians, cleaners, carpenters, and academic tutors in Pakistan.",
  keywords: ["local services", "electrician", "plumber", "AC repair", "home cleaning", "tutor", "Pakistan services"],
  openGraph: {
    title: "ServiceHub - Premium Local Service Marketplace",
    description: "Book certified professionals with upfront pricing, reviews, and secure checkout.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground transition-colors duration-300">
        <ClientWrapper>{children}</ClientWrapper>
      </body>
    </html>
  );
}
