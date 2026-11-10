import { useLayoutEffect, useRef } from "react";

export default function EditableBlogText({ value, editing, onChange }) {
  const ref = useRef(null),
    lastTyped = useRef(null),
    wasEditing = useRef(false);
  const changed = (value) => {
    lastTyped.current = value;
    onChange(value);
  };
  useLayoutEffect(() => {
    if (
      editing &&
      ref.current &&
      (!wasEditing.current || lastTyped.current !== value) &&
      ref.current.textContent !== value
    )
      ref.current.textContent = value;
    wasEditing.current = editing;
  }, [value, editing]);
  if (!editing) return <span style={{ whiteSpace: "pre-wrap" }}>{value}</span>;
  return (
    <span
      ref={ref}
      className="blog-editable-text"
      contentEditable="plaintext-only"
      suppressContentEditableWarning
      role="textbox"
      aria-label="Chỉnh sửa nội dung"
      tabIndex={0}
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
      }}
      onInput={(event) => changed(event.currentTarget.innerText)}
      onPaste={(event) => {
        event.preventDefault();
        const text = event.clipboardData.getData("text/plain");
        const selection = window.getSelection();
        if (
          !selection?.rangeCount ||
          !ref.current.contains(selection.anchorNode)
        )
          return;
        const range = selection.getRangeAt(0);
        range.deleteContents();
        const node = document.createTextNode(text);
        range.insertNode(node);
        range.setStartAfter(node);
        range.collapse(true);
        selection.removeAllRanges();
        selection.addRange(range);
        changed(ref.current.innerText);
      }}
    />
  );
}
