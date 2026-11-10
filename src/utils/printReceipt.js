export function printReceipt(element) {
  if (!element) return;
  const frame = document.createElement("iframe");
  frame.style.cssText = "position:fixed;width:0;height:0;border:0";
  document.body.appendChild(frame);
  const doc = frame.contentDocument;
  doc.open();
  doc.write(
    "<!doctype html><html><head><title>Hóa đơn</title><style>@page{margin:8mm}body{font:12px monospace;color:#111} .receipt-paper{max-width:380px;margin:auto;padding:16px;border:1px dashed #ccc;border-radius:14px}.receipt-head{text-align:center;white-space:pre-line}.receipt-head h3{margin:0}.receipt-line{display:flex;justify-content:space-between;gap:12px;margin:9px 0;overflow-wrap:anywhere}.receipt-rule{border-top:1px dashed #ccc;margin:14px 0}.receipt-total{font-size:15px;font-weight:bold}.receipt-footer{text-align:center;margin-top:16px;white-space:pre-line} .receipt-muted{color:#666;font-size:11px}</style></head><body></body></html>",
  );
  doc.close();
  doc.body.appendChild(element.cloneNode(true));
  frame.contentWindow.focus();
  frame.contentWindow.print();
  setTimeout(() => frame.remove(), 60000);
}
