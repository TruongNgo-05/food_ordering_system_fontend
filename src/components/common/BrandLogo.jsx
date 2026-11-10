import { useEffect, useState } from "react";
import blogService from "../../services/blogService";
import { mediaUrl } from "../../utils/mediaUrl";

let publishedFieldsCache = null;
let publishedFieldsRequest = null;

const loadPublishedFields = (refresh = false) => {
  if (publishedFieldsRequest) {
    return publishedFieldsRequest;
  }
  if (!refresh && publishedFieldsCache) {
    return Promise.resolve(publishedFieldsCache);
  }

  publishedFieldsRequest = blogService
    .get()
    .then(({ data }) => {
      publishedFieldsCache = data?.fields || {};
      return publishedFieldsCache;
    })
    .finally(() => {
      publishedFieldsRequest = null;
    });

  return publishedFieldsRequest;
};

export default function BrandLogo({
  as: Component = "a",
  href,
  to,
  onClick,
  className = "",
  ariaLabel = "Về trang chủ",
  fixed = false,
  fields,
  renderText = (_key, value) => value,
  ...props
}) {
  const [published, setPublished] = useState({}),
    [failed, setFailed] = useState(false);
  useEffect(() => {
    if (fixed || fields) return;
    let live = true;
    const load = async (refresh = false) => {
      try {
        const nextFields = await loadPublishedFields(refresh);
        if (live) setPublished(nextFields);
      } catch {
        /* Built-in brand remains available offline. */
      }
    };
    if (publishedFieldsCache) {
      setPublished(publishedFieldsCache);
    } else {
      void load();
    }
    const refresh = (event) => {
      if (
        event?.type === "blog-published" ||
        (event?.type === "storage" && event.key === "blog-published")
      ) {
        void load(true);
      }
    };
    window.addEventListener("storage", refresh);
    window.addEventListener("blog-published", refresh);
    return () => {
      live = false;
      window.removeEventListener("storage", refresh);
      window.removeEventListener("blog-published", refresh);
    };
  }, [fixed, fields]);
  const source = fixed ? {} : fields || published;
  const image = mediaUrl(source["header.logoUrl"] || "");
  useEffect(() => setFailed(false), [image]);
  const shared = {
    className: `brand-logo ${className}`.trim(),
    onClick,
    "aria-label": ariaLabel,
    ...props,
  };
  const content =
    image && !failed ? (
      <img
        className="brand-logo__image"
        src={image}
        alt={source["header.brandMain"] || "JLER"}
        onError={() => setFailed(true)}
      />
    ) : (
      <>
        <span className="brand-logo__main">
          {renderText("header.brandMain", source["header.brandMain"] || "JLER")}
        </span>
        <span className="brand-logo__sub">
          {renderText(
            "header.brandSub",
            source["header.brandSub"] || "SKY RESTAURANT",
          )}
        </span>
      </>
    );
  return Component === "button" ? (
    <button type="button" {...shared}>
      {content}
    </button>
  ) : (
    <Component {...shared} {...(to ? { to } : { href })}>
      {content}
    </Component>
  );
}
