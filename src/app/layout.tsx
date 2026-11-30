import type { Metadata } from "next";
import { Courier_Prime, Fraunces, Newsreader, Outfit } from "next/font/google";
import "./globals.css";

const display = Fraunces({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-display",
});

const text = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-text",
});

const ui = Outfit({
  subsets: ["latin"],
  variable: "--font-ui",
});

const courier = Courier_Prime({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-courier",
});

export const metadata: Metadata = {
  title: "Folio",
  description: "A writing desk for a book: manuscript, formatting, craft, fieldwork, goals, publishers, and print.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${display.variable} ${text.variable} ${ui.variable} ${courier.variable}`}>{children}</body>
    </html>
  );
}
