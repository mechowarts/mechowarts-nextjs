import { ThemeProvider } from "next-themes";
import { siteUrl } from "@/lib/site";
import { guestMode } from "@/lib/guest-rules";
import { ClerkProvider } from "@clerk/nextjs";
import type { Metadata, Viewport } from "next";
import {
  Anek_Bangla,
  Anek_Latin,
  Geist_Mono,
  Playfair_Display,
} from "next/font/google";
import "@/styles/index.css";
import { cn } from "@/lib/utils";
import ServiceWorkerManager from "@/components/pwa/service-worker-manager";
import RenderNudge from "@/components/shared/render-nudge";
import VisitorCount from "@/components/shared/visitor-count";

const playfairDisplayHeading = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-heading",
  // Only the landing page uses this face, so don't fetch it on every page.
  preload: false,
});

const anekLatin = Anek_Latin({
  subsets: ["latin"],
  variable: "--font-anek-latin",
});

const anekBangla = Anek_Bangla({
  subsets: ["bengali"],
  variable: "--font-anek-bangla",
  // Only names and chat messages can hold Bangla, so fetch it when needed.
  preload: false,
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: "Mechowarts",
  description: "Student portal for Mechatronics Engineering at RUET",
  applicationName: "Mechowarts",
  appleWebApp: {
    capable: true,
    title: "Mechowarts",
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  themeColor: "#0b6e66",
  colorScheme: "light dark",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const app = (
    <>
      {children}
      <ServiceWorkerManager />
      <RenderNudge />
      <VisitorCount />
    </>
  );
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        "h-full",
        "antialiased",
        anekLatin.variable,
        anekBangla.variable,
        geistMono.variable,
        "font-sans",
        playfairDisplayHeading.variable,
      )}
    >
      <body>
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          disableTransitionOnChange
        >
          {guestMode() ? app : <ClerkProvider>{app}</ClerkProvider>}
        </ThemeProvider>
      </body>
    </html>
  );
}
