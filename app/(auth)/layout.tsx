import { Suspense } from "react";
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
      <div
        aria-hidden="true"
        className="login-art relative hidden overflow-hidden lg:block"
      >
        <svg
          className="absolute inset-0 h-full w-full"
          viewBox="0 0 954 906"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
        >
          <path
            d="M-12 716L190 483L409 649L636 377L840 536L970 375"
            stroke="#5facb9"
            strokeOpacity=".34"
            strokeWidth="5"
          />
          <path
            d="M-12 607L130 514L295 574L530 408L734 491L970 270"
            stroke="#e4af71"
            strokeOpacity=".27"
            strokeWidth="3"
          />
          {[
            [190, 483],
            [409, 649],
            [636, 377],
            [840, 536],
          ].map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r="8" fill="#72bac5" opacity=".45" />
          ))}
          <circle cx="130" cy="514" r="7" fill="#dcb456" opacity=".42" />
          <circle cx="530" cy="408" r="7" fill="#dcb456" opacity=".42" />
          <rect
            x="280"
            y="234"
            width="393"
            height="423"
            rx="22"
            fill="#0b1220"
            fillOpacity=".79"
            stroke="#334155"
          />
          <rect x="311" y="269" width="332" height="42" rx="7" fill="#1e293b" />
          <circle cx="590" cy="290" r="7.5" fill="#14b8a6" />
          <path
            d="M318 340H545M318 370H499"
            stroke="#334155"
            strokeWidth="15"
            strokeLinecap="round"
          />
          <g fill="#111827" stroke="#1e293b">
            <rect x="311" y="418" width="332" height="90" rx="10" />
            <rect x="311" y="533" width="155" height="85" rx="9" />
            <rect x="487" y="533" width="156" height="85" rx="9" />
          </g>
          <path
            d="M334 443H452"
            stroke="#475569"
            strokeWidth="11"
            strokeLinecap="round"
          />
          <path
            d="M334 465H617M334 485H597"
            stroke="#334155"
            strokeWidth="9"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </main>
  );
}
