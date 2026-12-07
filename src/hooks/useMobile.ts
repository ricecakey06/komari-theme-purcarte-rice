import * as React from "react";

const MOBILE_BREAKPOINT = 768;

function detectIsMobile(): boolean {
  if (typeof window === "undefined") return false;
  return window.innerWidth < MOBILE_BREAKPOINT;
}

export function useIsMobile() {
  const [isMobile, setIsMobile] = React.useState<boolean>(detectIsMobile);

  React.useEffect(() => {
    const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`);
    const onChange = () => {
      setIsMobile(detectIsMobile());
    };
    mql.addEventListener("change", onChange);
    setIsMobile(detectIsMobile());
    return () => mql.removeEventListener("change", onChange);
  }, []);

  return isMobile;
}
