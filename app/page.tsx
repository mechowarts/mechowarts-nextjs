import Landing from "@/components/landing/landing";
import RootFooter from "@/components/shared/root-footer";
import { getStudentSession } from "@/lib/student-session";
import { redirect } from "next/navigation";
import { siteUrl } from "@/lib/site";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { cn } from "@/lib/utils";
import styles from "./home.module.css";

// The landing page keeps its own type. The rest of the app uses Anek.
const inter = Inter({ subsets: ["latin"] });

const title = "Mechowarts | RUET Mechatronics Student Portal";
const description =
  "Find your RUET Mechatronics classes, labs and exams, track attendance, study with a Pomodoro timer and chat with your series.";
export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: "Mechowarts",
    title,
    description,
    images: [
      {
        url: "/share.png",
        width: 1200,
        height: 630,
        alt: "Mechowarts · RUET Mechatronics",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/share.png"],
  },
};
export default async function Home() {
  const session = await getStudentSession();
  if (session?.allowed) redirect("/dashboard");
  return (
    <div className={cn(styles.home, inter.className)}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebSite",
            name: "Mechowarts",
            url: siteUrl.href,
            description,
          }).replaceAll("<", "\\u003c"),
        }}
      />
      <Landing />
      <RootFooter />
    </div>
  );
}
