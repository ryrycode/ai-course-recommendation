import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

import { StudentProvider } from "@/context/StudentContext";
import MaintenanceGuard from "@/components/MaintenanceGuard";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Thinker",
  description: "AI-Based Course Recommendation System",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body>
        <StudentProvider>
          <MaintenanceGuard>
            {children}
          </MaintenanceGuard>
        </StudentProvider>
      </body>
    </html>
  );
}