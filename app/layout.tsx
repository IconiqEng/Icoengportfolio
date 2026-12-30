import type { Metadata, Viewport } from "next";
import { Manrope, Newsreader } from "next/font/google";
import "./globals.css";
import StructuredData from "./components/StructuredData";
import { brand } from "./lib/worlds";

// Headlines: normal width and upright, with finer strokes the larger it is set.
const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  axes: ["opsz"],
  display: "swap",
});

// Everything you read or press.
const manrope = Manrope({ variable: "--font-manrope", subsets: ["latin"], display: "swap" });

const title = "IconiqEng | Website and Web App Development for Businesses";
const description =
  "We design and develop websites, online stores and custom web applications that help businesses communicate better, connect with their customers and grow online.";

export const metadata: Metadata = {
  metadataBase: new URL("https://iconiqeng.com"),
  title,
  description,
  keywords: [
    "business website development", "web development company", "custom web applications", "e-commerce development",
    "full-stack development", "UI/UX design", "website redesign", "website maintenance", "React", "Next.js",
  ],
  authors: [{ name: "IconiqEng" }],
  creator: "IconiqEng",
  publisher: "IconiqEng",
  alternates: { canonical: "/" },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://iconiqeng.com",
    title,
    description,
    siteName: "IconiqEng",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    creator: "@IconiqEng",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: brand.ivory,
  colorScheme: "light",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${newsreader.variable} ${manrope.variable}`}
      // The status of the 3D is recorded on this element after hydration.
      suppressHydrationWarning
    >
      <head>
        <StructuredData />
      </head>
      <body>{children}</body>
    </html>
  );
}
