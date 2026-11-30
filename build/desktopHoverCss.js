import { DESKTOP_HOVER_QUERY } from "../src/utils/desktopHover.js";

// Also protect imported vendor styles, e.g. React Toastify, in dev and build.
export default function desktopHoverCss() {
  return {
    postcssPlugin: "jler-desktop-hover",
    OnceExit(root, { AtRule }) {
      root.walkRules((rule) => {
        if (!rule.selector.includes(":hover")) return;
        for (let parent = rule.parent; parent; parent = parent.parent) {
          if (parent.type === "atrule" && parent.name === "media" && parent.params === DESKTOP_HOVER_QUERY) return;
        }
        const hover = rule.selectors.filter((selector) => selector.includes(":hover"));
        const rest = rule.selectors.filter((selector) => !selector.includes(":hover"));
        const media = new AtRule({ name: "media", params: DESKTOP_HOVER_QUERY });
        media.append(rule.clone({ selector: hover.join(", ") }));
        rule.before(media);
        if (rest.length) rule.selectors = rest;
        else rule.remove();
      });
    },
  };
}
