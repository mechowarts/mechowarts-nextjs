import { siteUrl } from "@/lib/site";
import { ClerkProvider } from "@clerk/nextjs";
import type { Metadata, Viewport } from "next";
import { Geist_Mono, Playfair_Display, Inter } from "next/font/google";
import "@/styles/index.css";
import { cn } from "@/lib/utils";
import ServiceWorkerManager from "@/components/pwa/service-worker-manager";

const playfairDisplayHeading = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-heading",
});

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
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
  colorScheme: "light",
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
        <ClerkProvider>
          {children}
          <ServiceWorkerManager />
        </ClerkProvider>
      </body>
    </html>
  );
}
