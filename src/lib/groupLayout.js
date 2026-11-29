/**
 * Where n pictures sit inside a w×h box (design pixels): one row up to three, otherwise two tidy rows
 * (the second row centred), so a child can point at each one. Used by the DOM and by the 3D card face,
 * so both draw exactly the same picture. Returns centres and a size: [{ x, y, s }]. Pictures are never larger than 150.
 */
export function groupLayout(n, w, h, pad = 10, sizeN = n) {
  if (n <= 0) return [];
  const rows = n <= 3 ? 1 : 2;
  const cols = Math.ceil(n / rows);
  // `sizeN` sizes the pictures as if the group were that big, so two groups side by side use the same size.
  const sr = sizeN <= 3 ? 1 : 2; const sc = Math.ceil(sizeN / sr);
  const s = Math.min((w - 2 * pad) / sc, (h - 2 * pad) / sr, 150) * 0.94;
  const out = [];
  for (let r = 0; r < rows; r++) {
    const inRow = r === 0 ? cols : n - cols;
    const y = h / 2 + (r - (rows - 1) / 2) * s * 1.04;
    for (let c = 0; c < inRow; c++) out.push({ x: w / 2 + (c - (inRow - 1) / 2) * s * 1.04, y, s });
  }
  return out;
}
