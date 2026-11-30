import { useEffect, useRef, useState } from "react";

// Shared directional header behavior for storefront and QR ordering.
export default function useCompactHeader() {
  const lastScroll = useRef(0);
  const [scrolled, setScrolled] = useState(false);
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    const isMobile = () => window.innerWidth <= 1100;
    const onResize = () => {
      if (isMobile()) setCompact(false);
    };
    lastScroll.current = Math.max(0, window.scrollY);
    setScrolled(lastScroll.current > 60);
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        const y = Math.max(0, window.scrollY);
        const delta = y - lastScroll.current;
        setScrolled(y > 60);
        if (isMobile()) setCompact(false);
        else if (y <= 48) setCompact(false);
        else if (delta >= 8 && y > 100) setCompact(true);
        else if (delta <= -8) setCompact(false);
        if (Math.abs(delta) >= 8 || y <= 48) lastScroll.current = y;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      window.cancelAnimationFrame(frame);
    };
  }, []);
  return { scrolled, compact };
}
