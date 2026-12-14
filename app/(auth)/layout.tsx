import { Suspense } from "react";

export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <main className="selection:bg-primary selection:text-background from-background to-muted/40 flex min-h-screen items-center justify-center bg-linear-to-b p-4">
      <Suspense>{children}</Suspense>
    </main>
  );
}
