import Brand from "@/components/shared/brand";
import EmptyNote from "@/components/shared/empty-note";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "Offline | Mechowarts",
  robots: { index: false, follow: false },
};

/**
 * The service worker shows this page at the address that was asked for, and
 * opens it again there. A plain script, because the ones of Next may not be on
 * the device. A phone on a Wi-Fi without internet never says that it is online.
 */
const COME_BACK = `{
  const back = () =>
    location.pathname === "/offline"
      ? location.replace("/dashboard")
      : location.reload();
  addEventListener("online", back);
  setInterval(() => {
    fetch("/manifest.webmanifest", { method: "HEAD", cache: "no-store" })
      .then(back, () => {});
  }, 5000);
}`;

export default function OfflinePage() {
  return (
    <main className="bg-page flex min-h-dvh flex-col items-start justify-center gap-6 px-5 sm:items-center">
      <div className="flex w-full max-w-md flex-col gap-5">
        <Brand />
        <EmptyNote
          level="h1"
          title="You are offline"
          action={
            <Button asChild>
              <a href="">Try again</a>
            </Button>
          }
        >
          The page you wanted opens by itself when you are connected again.
        </EmptyNote>
      </div>
      <script dangerouslySetInnerHTML={{ __html: COME_BACK }} />
    </main>
  );
}
