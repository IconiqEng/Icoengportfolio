import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Manrope, Sora } from "next/font/google";
import "./globals.css";
import StructuredData from "./components/StructuredData";
import { DEFAULT_WORLD, getWorld } from "./lib/worlds";

// Round geometric display face; its weight axis is what the headline plays with.
const sora = Sora({ variable: "--font-sora", subsets: ["latin"], display: "swap" });

// The soft voice next to it. Only the italic is used.
const instrument = Instrument_Serif({
  variable: "--font-instrument",
  subsets: ["latin"],
  weight: "400",
  style: "italic",
  display: "swap",
});

const manrope = Manrope({ variable: "--font-manrope", subsets: ["latin"], display: "swap" });

const title = "IconiqEng | Website Development and Digital Experience Studio";
const description =
  "We don't just build websites. We create digital experiences that make businesses stand out. Website, full-stack, e-commerce and custom web app development from IconiqEng.";

export const metadata: Metadata = {
  metadataBase: new URL("https://iconiqeng.com"),
  title,
  description,
  keywords: [
    "website development", "web development agency", "full-stack development", "e-commerce development",
    "custom web applications", "UI/UX design", "3D websites", "React", "Next.js", "Node.js", "Python", "AWS",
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
  themeColor: getWorld(DEFAULT_WORLD).palette.ground,
  colorScheme: "light",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${sora.variable} ${instrument.variable} ${manrope.variable}`}
      // The chosen world and the 3D stage's status are recorded on this element after hydration.
      suppressHydrationWarning
    >
      <head>
        <StructuredData />
      </head>
      <body>{children}</body>
    </html>
  );
}
