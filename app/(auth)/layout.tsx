import { Suspense } from "react";
import StoryArt from "@/components/story/story-art";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <main className="login-page safe-bottom grid min-h-dvh pt-[env(safe-area-inset-top)] lg:grid-cols-2 lg:pb-0">
      <div className="flex min-w-0 items-center justify-center px-5 py-8 sm:px-10">
        <Suspense fallback={<p role="status">Loading sign in…</p>}>
          {children}
        </Suspense>
      </div>
      <div className="sticky top-0 hidden h-dvh lg:block">
        <StoryArt />
      </div>
    </main>
  );
}
