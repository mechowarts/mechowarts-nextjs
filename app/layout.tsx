import { ThemeProvider } from "next-themes";
import { siteUrl } from "@/lib/site";
import { ClerkProvider } from "@clerk/nextjs";
import type { Metadata, Viewport } from "next";
import { Geist_Mono, Playfair_Display, Inter } from "next/font/google";
import "@/styles/index.css";
import { cn } from "@/lib/utils";
import ServiceWorkerManager from "@/components/pwa/service-worker-manager";
import RenderNudge from "@/components/shared/render-nudge";

const playfairDisplayHeading = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-heading",
  // Only the landing page uses this face, so don't fetch it on every page.
  preload: false,
});

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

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
  themeColor: "#0f766e",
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
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        "h-full",
        "antialiased",
        inter.variable,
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
          <ClerkProvider>
            {children}
            <ServiceWorkerManager />
            <RenderNudge />
          </ClerkProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
