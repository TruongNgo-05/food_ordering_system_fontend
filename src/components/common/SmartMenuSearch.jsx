import { useEffect, useRef, useState } from "react";
import { CloseOutlined, SearchOutlined, HistoryOutlined } from "@ant-design/icons";
import { getFoods } from "../../services/userService";

const HISTORY_KEY = "jler-menu-search-history";
const readHistory = () => {
  try {
    const list = JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
    return Array.isArray(list) ? list.filter((x) => typeof x === "string").slice(0, 6) : [];
  } catch { return []; }
};

export default function SmartMenuSearch({ keyword = "", onKeywordChange, onSearchSubmit, activeCategoryId = 0, placeholder = "Tìm món ăn, đồ uống...", localFoods, rightAddon = null }) {
  const [open, setOpen] = useState(false);
  const [history, setHistory] = useState(readHistory);
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const root = useRef(null);
  const input = useRef(null);
  const original = useRef(keyword);
  const query = keyword.trim();
  const isLocal = Array.isArray(localFoods);
  const visibleSuggestions = isLocal ? localFoods.slice(0, 6) : suggestions;

  const begin = () => {
    if (!open) { original.current = keyword; setOpen(true); }
  };
  const close = () => { setOpen(false); input.current?.blur(); };
  const cancel = () => { onKeywordChange(original.current); close(); };
  const submit = (value) => {
    const next = value.trim();
    onKeywordChange(next);
    if (next) {
      const list = [next, ...history.filter((x) => x.toLocaleLowerCase() !== next.toLocaleLowerCase())].slice(0, 6);
      setHistory(list);
      try { localStorage.setItem(HISTORY_KEY, JSON.stringify(list)); } catch { /* unavailable storage */ }
    }
    close();
    onSearchSubmit?.(next);
  };

  useEffect(() => {
    let active = true;
    setSuggestions([]);
    setFailed(false);
    setLoading(Boolean(!isLocal && open && query));
    if (isLocal || !open || !query) return;
    const timer = window.setTimeout(async () => {
      try {
        const response = await getFoods({ page: 0, size: 6, name: query, ...(activeCategoryId ? { categoryId: activeCategoryId } : {}) });
        if (active) setSuggestions(response.data?.data?.content || []);
      } catch { if (active) setFailed(true); }
      finally { if (active) setLoading(false); }
    }, 250);
    return () => { active = false; window.clearTimeout(timer); };
  }, [open, query, activeCategoryId, isLocal]);

  useEffect(() => {
    const handleKey = (event) => {
      if (event.key === "Escape" && open) { event.preventDefault(); close(); }
      if (event.key === "/" && !event.ctrlKey && !event.metaKey && !event.altKey && !event.target?.closest?.("input,textarea,select,[contenteditable], [role=dialog]")) {
        if (document.querySelector('.ant-modal-wrap:not([style*="display: none"]), .header--menu-open, .table-order-cart-overlay')) return;
        event.preventDefault(); input.current?.focus();
      }
    };
    const handleOutside = (event) => { if (open && !root.current?.contains(event.target)) close(); };
    document.addEventListener("keydown", handleKey);
    document.addEventListener("pointerdown", handleOutside);
    return () => { document.removeEventListener("keydown", handleKey); document.removeEventListener("pointerdown", handleOutside); };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const media = window.matchMedia?.("(max-width: 1100px)");
    if (!media) return;
    const previous = document.body.style.overflow;
    const sync = () => { document.body.style.overflow = media.matches ? "hidden" : previous; };
    sync(); media.addEventListener("change", sync);
    return () => { media.removeEventListener("change", sync); document.body.style.overflow = previous; };
  }, [open]);

  return (
    <div ref={root} className={`jler-smart-search${open ? " is-open" : ""}`} role="search">
      <div className="jler-search-top">
        <form className="jler-search-field" onSubmit={(e) => { e.preventDefault(); submit(keyword); }}>
          <button type="submit" aria-label="Tìm món ăn" className="jler-search-submit" onClick={(event) => { if (!open) { event.preventDefault(); input.current?.focus(); } }}><SearchOutlined /></button>
          <input ref={input} type="search" value={keyword} aria-label="Tìm món ăn" placeholder={placeholder} onFocus={begin} onChange={(e) => onKeywordChange(e.target.value)} autoComplete="off" enterKeyHint="search" />
          {keyword ? <button type="button" className="jler-search-clear" aria-label="Xóa từ khóa" onClick={() => { onKeywordChange(""); input.current?.focus(); }}><CloseOutlined /></button> : <kbd className="jler-search-shortcut">/</kbd>}
        </form>
        {open && <button type="button" className="jler-search-cancel" onClick={cancel}>Hủy</button>}
        {rightAddon}
      </div>
      {open && <div className="jler-search-panel">
        {query && <section aria-label="Gợi ý món ăn">
          <h3>Gợi ý</h3>
          {loading ? <p role="status">Đang tìm món...</p> : failed ? <p>Không tải được gợi ý. Bạn vẫn có thể tìm kiếm.</p> : visibleSuggestions.length ? visibleSuggestions.map((food) => <button key={food.id} type="button" className="jler-search-suggestion" onClick={() => submit(food.name)}><SearchOutlined /><span>{food.name}</span>{food.price != null && <strong>{Number(food.price).toLocaleString("vi-VN")}đ</strong>}</button>) : <p>Không tìm thấy món phù hợp.</p>}
          <button className="jler-search-all" type="button" onClick={() => submit(keyword)}>Xem kết quả cho “{query}”</button>
        </section>}
        <section aria-label="Tìm gần đây">
          <div className="jler-search-history-title"><h3>Tìm gần đây</h3>{history.length > 0 && <button type="button" onClick={() => { setHistory([]); try { localStorage.removeItem(HISTORY_KEY); } catch { /* unavailable storage */ } }}>Xóa</button>}</div>
          {history.length ? <div className="jler-search-history">{history.map((term) => <button key={term} type="button" onClick={() => submit(term)}><HistoryOutlined /> {term}</button>)}</div> : <p>Chưa có tìm kiếm gần đây.</p>}
        </section>
      </div>}
    </div>
  );
}
