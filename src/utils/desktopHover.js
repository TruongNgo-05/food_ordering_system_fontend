// Keep visual hover exclusive to the desktop layout with a real pointing device.
export const DESKTOP_HOVER_QUERY = "(min-width: 1101px) and (hover: hover) and (pointer: fine)";
const guard = ':where(html[data-jler-hover] *)';

export function guardHoverSelector(selector) {
  // Idempotent: CSS-in-JS may transform nested selectors more than once.
  return selector.replace(/(:hover(?![\w-])|\.[\w-]+-row-hover(?![\w-]))(?!:where\(html\[data-jler-hover\] \*\))/g,
    (match) => match + guard);
}

// Ant Design generates selectors at runtime, outside the project's CSS files.
export const desktopHoverTransformer = {
  visit(cssObject) {
    const result = {};
    for (const [key, value] of Object.entries(cssObject)) {
      result[guardHoverSelector(key)] = value;
    }
    return result;
  },
};

export function getDesktopHover() {
  return typeof window !== "undefined" && Boolean(window.matchMedia?.(DESKTOP_HOVER_QUERY).matches);
}

export function subscribeDesktopHover(listener) {
  const media = typeof window !== "undefined" && window.matchMedia?.(DESKTOP_HOVER_QUERY);
  if (!media) return () => {};
  if (media.addEventListener) {
    media.addEventListener("change", listener);
    return () => media.removeEventListener("change", listener);
  }
  media.addListener?.(listener);
  return () => media.removeListener?.(listener);
}
