import type { Metadata } from "next";
import { JetBrains_Mono, Press_Start_2P } from "next/font/google";
import { ToastProvider } from "@/components/ui/toast";
import "./globals.css";

const mono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

const pixel = Press_Start_2P({
  variable: "--font-pixel",
  weight: "400",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Mee-Eain | Learn, connect, grow",
  description: "A learning community for curious minds across Myanmar and ASEAN.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${mono.variable} ${pixel.variable}`}><body><ToastProvider>{children}</ToastProvider></body></html>
  );
}
