import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Space_Grotesk, Syne } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { ConvexClientProvider } from "./convex-client-provider";
import { SiteChrome } from "@/components/shell/site-chrome";

/* Three intentional voices: Syne for sculptural wordmarks/records,
   Space Grotesk for dense crisp UI labels, and JetBrains Mono for every
   numeral and exposed coordinate. Next/font self-hosts with zero-CLS metrics. */
const display = Syne({
  variable: "--font-syne",
  subsets: ["latin"],
  weight: ["700", "800"],
  display: "swap",
});

const sans = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const mono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Shreve League",
  description:
    "Prizes, playoff picture, and history for the Shreve fantasy football league.",
  icons: {
    apple: "/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#101114",
  viewportFit: "cover",
  colorScheme: "light",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${sans.variable} ${mono.variable}`}
    >
      <head>
        {process.env.NODE_ENV === "development" &&
          process.env.ENABLE_REACT_GRAB === "1" && (
            <Script
              src="//unpkg.com/react-grab/dist/index.global.js"
              crossOrigin="anonymous"
              strategy="beforeInteractive"
              data-enabled="true"
            />
          )}
      </head>
      <body className="antialiased">
        <ConvexClientProvider>
          <SiteChrome>{children}</SiteChrome>
        </ConvexClientProvider>
      </body>
    </html>
  );
}
