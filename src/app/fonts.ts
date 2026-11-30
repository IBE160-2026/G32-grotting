import { Archivo, DM_Mono, Schibsted_Grotesk } from "next/font/google";

// The three faces of DESIGN.md. `layout.tsx` and `global-error.tsx`, which
// replaces it, set the same variables on <html>.
const schibstedGrotesk = Schibsted_Grotesk({
  subsets: ["latin"],
  variable: "--font-schibsted",
  display: "swap",
});

const dmMono = DM_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-dm-mono",
  display: "swap",
});

const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

export const FONT_VARIABLES = `${schibstedGrotesk.variable} ${dmMono.variable} ${archivo.variable}`;
