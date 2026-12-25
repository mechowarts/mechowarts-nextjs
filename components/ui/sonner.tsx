"use client";

import { useTheme } from "next-themes";
import { Toaster as Sonner, type ToasterProps } from "sonner";

// Under the top bar, so a message never covers the main button, the chat box
// or the phone tab bar.
const top = "calc(var(--bar-height) + 0.75rem)";

/** Where messages slide in. What they look like is `NoticeToast`. */
function Toaster(props: ToasterProps) {
  const { resolvedTheme } = useTheme();
  return (
    <Sonner
      theme={resolvedTheme === "dark" ? "dark" : "light"}
      position="top-right"
      offset={{ top, right: "1.5rem" }}
      mobileOffset={{ top, left: "0.75rem", right: "0.75rem" }}
      visibleToasts={3}
      {...props}
    />
  );
}

export { Toaster };
