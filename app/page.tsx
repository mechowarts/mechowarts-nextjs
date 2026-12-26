import Landing from "@/components/landing/landing";
import RootFooter from "@/components/shared/root-footer";
import { getStudentSession } from "@/lib/student-session";
import { redirect } from "next/navigation";
import { publicPage, siteUrl } from "@/lib/site";
import { Inter } from "next/font/google";
import { cn } from "@/lib/utils";
import styles from "./home.module.css";

// The landing page keeps its own type. The rest of the app uses Anek.
const inter = Inter({ subsets: ["latin"] });

const title = "Mechowarts | RUET Mechatronics Student Portal";
const description =
  "Classes, exams and attendance for RUET Mechatronics, with short voiced lessons, class notes, a question bank and a championship every Friday.";
export const metadata = publicPage(title, description, "/");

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
