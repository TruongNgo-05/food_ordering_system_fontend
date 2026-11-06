// Form convenience only. The existing create/update API receives the chosen value.
export function suggestTableNumber(tables = [], firstCode) {
  const codes = tables
    .map((table) => table.tableNumber)
    .filter((code) => typeof code === "string" && code.trim())
    .map((code) => code.trim());
  const first = String(firstCode || codes[0] || "T00").trim();
  const match = first.match(/^(.*?)([0-9]+)$/u);
  const prefix = match ? match[1] : first;
  const width = match ? match[2].length : 2;
  let highest = match ? BigInt(match[2]) : 0n;
  for (const code of codes) {
    const candidate = code.match(/^(.*?)([0-9]+)$/u);
    if (
      candidate &&
      candidate[1].toLocaleLowerCase() === prefix.toLocaleLowerCase()
    ) {
      const value = BigInt(candidate[2]);
      if (value > highest) highest = value;
    }
  }
  return prefix + (highest + 1n).toString().padStart(width, "0");
}
