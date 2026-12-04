import { IBM_Plex_Sans_Arabic, Instrument_Serif, Inter, JetBrains_Mono } from "next/font/google";

/*
 * AMAN Technologies' typefaces (as on aman.mr), loaded for this section only:
 * Instrument Serif for headlines, Inter for text, JetBrains Mono for labels and
 * code, IBM Plex Sans Arabic for Arabic. They come with Next.js (next/font):
 * no new package.
 */

const display = Instrument_Serif({ variable: "--font-ce-display", subsets: ["latin", "latin-ext"], weight: "400", display: "swap" });

const sans = Inter({ variable: "--font-ce-sans", subsets: ["latin", "latin-ext"], display: "swap" });

const mono = JetBrains_Mono({ variable: "--font-ce-mono", subsets: ["latin"], display: "swap" });

/** Only downloaded when Arabic glyphs are drawn: FR and EN never fetch it. */
const arabic = IBM_Plex_Sans_Arabic({ variable: "--font-ce-arabic", subsets: ["arabic"], weight: ["400", "500", "600"], display: "swap", preload: false });

export const escapeFontVariables = [display.variable, sans.variable, mono.variable, arabic.variable].join(" ");
