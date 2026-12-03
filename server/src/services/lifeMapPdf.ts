import { readFile } from "node:fs/promises";
import path from "node:path";
import * as fontkit from "fontkit";
import {
  PDFDocument,
  TextRenderingMode,
  beginText,
  concatTransformationMatrix,
  drawObject,
  endText,
  popGraphicsState,
  pushGraphicsState,
  rgb,
  setFillingColor,
  setFontAndSize,
  setLineWidth,
  setStrokingColor,
  setTextMatrix,
  setTextRenderingMode,
  showText,
  type PDFEmbeddedPage,
  type PDFFont,
  type PDFName,
  type PDFPage,
  type RGB,
} from "pdf-lib";
import { LIFE_MAP_BLOCKS, LIFE_MAP_ROWS, lifeMapCell, type LifeMap, type LifeMapRowKey, type LifeMapYear } from "../../../shared/life-map.js";
import { ASSET_DIR } from "./numerologyPdf.js";

/**
 * File "Bản đồ cuộc đời" 1 trang A4 dọc theo ảnh mẫu khách gửi 03/12/2026 (trang 38 của bộ ebook gốc): nền xanh hoàng
 * gia, khung vàng, dòng "Họ tên / Ngày sinh", tiêu đề đỏ viền vàng, ba bảng 30 năm (0–29, 30–59, 60–89). Ô chuyển đổi,
 * Đỉnh cao, Giai đoạn, Thử thách nền xanh; Bản chất, Năm cá nhân, Năm thế giới nền vàng; hàng Vua/Nợ nghiệp nền hồng
 * đậm; cột của năm xuất file tô đỏ như cột tuổi 46 (năm 2024) trong ảnh mẫu.
 *
 * Chữ dùng bộ Faustina của ebook Thần số học (có đủ dấu tiếng Việt); khung xoáy góc dưới dùng chung `full/frame.pdf`.
 */

const PAGE_W = 595.5;
const PAGE_H = 842.25;

const hex = (value: string) => rgb(parseInt(value.slice(1, 3), 16) / 255, parseInt(value.slice(3, 5), 16) / 255, parseInt(value.slice(5, 7), 16) / 255);

const C = {
  page: hex("#1d3caf"),
  pageEdge: hex("#16308f"),
  frame: hex("#f2c14e"),
  gold: hex("#f7c544"),
  goldText: hex("#9a5200"),
  blue: hex("#1f3fc4"),
  grid: hex("#ffffff"),
  navy: hex("#14206b"),
  white: hex("#ffffff"),
  magenta: hex("#c4168a"),
  red: hex("#e3262d"),
  title: hex("#e4161d"),
  label: hex("#1b2a8a"),
  karmicLabel: hex("#e3262d"),
  green: hex("#4cc35a"),
  pink: hex("#ff3ea5"),
  footer: hex("#9fd8ff"),
  flower: hex("#7cc243"),
  flowerCore: hex("#3d8b1f"),
};

/** Bảng: cột nhãn + 30 cột năm, chiều cao hàng theo ảnh mẫu (hàng nhãn hai dòng cao hơn). */
const TABLE = { left: 26, right: PAGE_W - 26, labelWidth: 62, firstTop: 122, gap: 13 };
const ROW_H: Record<"age" | LifeMapRowKey, number> = {
  age: 14.5,
  spiritual: 22.2,
  mental: 22.2,
  physical: 22.2,
  essence: 22.2,
  master: 22.2,
  personalYear: 22.2,
  pinnacle: 14.5,
  period: 14.5,
  challenge: 14.5,
  year: 22.2,
};
/** Hàng nền vàng (chữ trắng viền cam như ảnh mẫu); còn lại nền xanh, riêng Vua/Nợ nghiệp nền hồng. */
const GOLD_ROWS = new Set<LifeMapRowKey>(["essence", "personalYear", "year"]);

type Fonts = { semi: PDFFont; boldItalic: PDFFont };
type Ctx = { page: PDFPage; fonts: Fonts; keys: Map<PDFFont, PDFName> };
type TextOptions = { font: PDFFont; size: number; color: RGB; bold?: boolean; outline?: { color: RGB; width: number } };

const top = (y: number) => PAGE_H - y;

function fontKey(ctx: Ctx, font: PDFFont) {
  let key = ctx.keys.get(font);
  if (!key) ctx.keys.set(font, (key = ctx.page.node.newFontDictionary(font.name, font.ref)));
  return key;
}

/**
 * Chữ có chân chữ tại `baseline` (tính từ mép trên); `bold` tô viền cùng màu. `outline`: vẽ viền màu khác TRƯỚC rồi tô
 * chữ đè lên, để viền nằm ngoài nét chữ (chữ trắng viền nâu trên nền vàng như ảnh mẫu) thay vì lấn vào lòng chữ.
 */
function text(ctx: Ctx, value: string, x: number, baseline: number, options: TextOptions) {
  if (!value) return;
  const glyphs = options.font.encodeText(value);
  const run = (mode: TextRenderingMode, fill: RGB, stroke: RGB, width: number) => [
    pushGraphicsState(),
    setFillingColor(fill),
    setStrokingColor(stroke),
    setLineWidth(width),
    setTextRenderingMode(mode),
    beginText(),
    setFontAndSize(fontKey(ctx, options.font), options.size),
    setTextMatrix(1, 0, 0, 1, x, top(baseline)),
    showText(glyphs),
    endText(),
    popGraphicsState(),
  ];
  const boldWidth = options.size * 0.035;
  if (options.outline) {
    ctx.page.pushOperators(...run(TextRenderingMode.Outline, options.color, options.outline.color, options.outline.width), ...run(TextRenderingMode.FillAndOutline, options.color, options.color, boldWidth));
  } else {
    ctx.page.pushOperators(...run(options.bold ? TextRenderingMode.FillAndOutline : TextRenderingMode.Fill, options.color, options.color, boldWidth));
  }
}

function centered(ctx: Ctx, value: string, cx: number, baseline: number, options: TextOptions) {
  text(ctx, value, cx - options.font.widthOfTextAtSize(value, options.size) / 2, baseline, options);
}

/** Chữ căn giữa theo cả hai chiều trong một ô. */
function cellText(ctx: Ctx, value: string, x: number, y: number, w: number, h: number, options: TextOptions) {
  centered(ctx, value, x + w / 2, y + h / 2 + options.size * 0.34, options);
}

function rect(ctx: Ctx, x: number, y: number, w: number, h: number, color: RGB) {
  ctx.page.drawRectangle({ x, y: top(y + h), width: w, height: h, color });
}

// ───────────────────────────── Trang trí ─────────────────────────────

/** Bông hoa xanh nhiều cánh ở góc phải (như ảnh mẫu). */
function sunburst(ctx: Ctx, cx: number, cy: number, r: number) {
  const points = 22;
  let d = "";
  for (let index = 0; index < points * 2; index += 1) {
    const angle = (Math.PI * index) / points - Math.PI / 2;
    const radius = index % 2 === 0 ? r : r * 0.72;
    d += `${index === 0 ? "M" : "L"}${(Math.cos(angle) * radius).toFixed(2)} ${(Math.sin(angle) * radius).toFixed(2)} `;
  }
  ctx.page.drawSvgPath(`${d}Z`, { x: cx, y: top(cy), color: C.flower, borderColor: C.flowerCore, borderWidth: 0.6 });
  ctx.page.drawCircle({ x: cx, y: top(cy), size: r * 0.42, color: C.flowerCore });
  ctx.page.drawCircle({ x: cx, y: top(cy), size: r * 0.18, color: C.flower });
}

/** Biểu tượng tròn xanh lá trước "Họ tên" (người) và "Ngày sinh" (lịch). */
function badgeIcon(ctx: Ctx, kind: "person" | "calendar", cx: number, cy: number) {
  ctx.page.drawCircle({ x: cx, y: top(cy), size: 8, color: C.green, borderColor: C.white, borderWidth: 0.8 });
  if (kind === "person") {
    ctx.page.drawCircle({ x: cx, y: top(cy - 2), size: 2.4, color: C.white });
    ctx.page.drawSvgPath("M-4.4 0 C-4.4 -3.4 4.4 -3.4 4.4 0 Z", { x: cx, y: top(cy + 4.4), color: C.white });
  } else {
    rect(ctx, cx - 4.4, cy - 3.6, 8.8, 7.6, C.white);
    rect(ctx, cx - 4.4, cy - 3.6, 8.8, 2.2, C.flowerCore);
    for (const [dx, dy] of [[-2.6, 0.4], [0, 0.4], [2.6, 0.4], [-2.6, 2.6], [0, 2.6], [2.6, 2.6]]) rect(ctx, cx + dx - 0.8, cy + dy - 0.6, 1.6, 1.3, C.green);
  }
}

function drawFrame(ctx: Ctx, swirls: PDFEmbeddedPage) {
  const { page } = ctx;
  page.drawRectangle({ x: 0, y: 0, width: PAGE_W, height: PAGE_H, color: C.page });
  page.drawRectangle({ x: 6, y: 6, width: PAGE_W - 12, height: PAGE_H - 12, borderColor: C.pageEdge, borderWidth: 3 });
  // Khung vàng đôi, chừa khoảng trống ở dòng "Họ tên" như ảnh mẫu.
  for (const inset of [14, 18.5]) {
    page.drawRectangle({ x: inset, y: inset + 22, width: PAGE_W - inset * 2, height: PAGE_H - inset * 2 - 62, borderColor: C.frame, borderWidth: inset === 14 ? 1.1 : 0.5 });
  }
  const name = page.node.newXObject("Swirls", swirls.ref);
  page.pushOperators(pushGraphicsState(), concatTransformationMatrix(1, 0, 0, 1, 0, 0), drawObject(name), popGraphicsState());
  sunburst(ctx, PAGE_W - 24, 26, 15);
  sunburst(ctx, PAGE_W - 24, PAGE_H - 26, 13);
}

function drawHeader(ctx: Ctx, map: LifeMap) {
  const label: TextOptions = { font: ctx.fonts.boldItalic, size: 15, color: C.green };
  const value: TextOptions = { font: ctx.fonts.boldItalic, size: 15, color: C.pink };
  const baseline = 33;
  badgeIcon(ctx, "person", 34, baseline - 5);
  text(ctx, "Họ tên:", 46, baseline, label);
  const nameX = 46 + label.font.widthOfTextAtSize("Họ tên: ", label.size);
  const birthLabel = "Ngày sinh:";
  const birthRight = PAGE_W - 48;
  const birthValueWidth = value.font.widthOfTextAtSize(map.birthDateLabel, value.size);
  const birthLabelX = birthRight - birthValueWidth - label.font.widthOfTextAtSize(`${birthLabel} `, label.size);
  // Tên dài thì thu nhỏ cho vừa khoảng trống trước "Ngày sinh".
  const name = map.displayName.toLocaleUpperCase("vi");
  const room = birthLabelX - 24 - nameX;
  const nameSize = Math.min(value.size, (value.size * room) / Math.max(1, value.font.widthOfTextAtSize(name, value.size)));
  text(ctx, name, nameX, baseline, { ...value, size: nameSize });
  badgeIcon(ctx, "calendar", birthLabelX - 12, baseline - 5);
  text(ctx, birthLabel, birthLabelX, baseline, label);
  text(ctx, map.birthDateLabel, birthRight - birthValueWidth, baseline, value);

  // Tiêu đề đỏ viền vàng.
  centered(ctx, "BẢN ĐỒ CUỘC ĐỜI", PAGE_W / 2, 92, { font: ctx.fonts.semi, size: 34, color: C.title, outline: { color: C.frame, width: 1.6 } });
}

function blockHeight() {
  return ROW_H.age + LIFE_MAP_ROWS.reduce((sum, row) => sum + ROW_H[row.key], 0);
}

function drawBlock(ctx: Ctx, years: LifeMapYear[], y0: number, highlightYear: number | null) {
  const { left, right, labelWidth } = TABLE;
  const colW = (right - left - labelWidth) / years.length;
  const height = blockHeight();
  const label: TextOptions = { font: ctx.fonts.semi, size: 7.4, color: C.label, bold: true };
  const number: TextOptions = { font: ctx.fonts.semi, size: 9.4, color: C.white, bold: true };
  const goldNumber: TextOptions = { ...number, outline: { color: C.goldText, width: 1.5 } };
  const highlight = years.findIndex((item) => item.year === highlightYear);

  // Lưới trắng = nền trắng, các ô vẽ lùi vào 0,6pt.
  rect(ctx, left - 1.2, y0 - 1.2, right - left + 2.4, height + 2.4, C.gold);
  rect(ctx, left, y0, right - left, height, C.grid);
  const pad = 0.6;
  const cell = (x: number, y: number, w: number, h: number, color: RGB) => rect(ctx, x + pad, y + pad, w - pad * 2, h - pad * 2, color);

  // Hàng "Tuổi".
  let y = y0;
  cell(left, y, labelWidth, ROW_H.age, C.gold);
  cellText(ctx, "Tuổi", left, y, labelWidth, ROW_H.age, { ...label, size: 8.4 });
  years.forEach((item, index) => {
    const x = left + labelWidth + index * colW;
    cell(x, y, colW, ROW_H.age, C.gold);
    cellText(ctx, String(item.age), x, y, colW, ROW_H.age, { ...label, size: 8.2, color: C.navy });
  });
  y += ROW_H.age;

  for (const row of LIFE_MAP_ROWS) {
    const h = ROW_H[row.key];
    cell(left, y, labelWidth, h, C.gold);
    const lines = row.label.split("\n");
    const lineGap = 8.4;
    const firstBaseline = y + h / 2 - ((lines.length - 1) * lineGap) / 2 + label.size * 0.34;
    lines.forEach((line, index) => centered(ctx, line, left + labelWidth / 2, firstBaseline + index * lineGap, { ...label, color: row.key === "master" ? C.karmicLabel : C.label }));

    const background = row.key === "master" ? C.magenta : GOLD_ROWS.has(row.key) ? C.gold : C.blue;
    years.forEach((item, index) => {
      const x = left + labelWidth + index * colW;
      const marked = index === highlight && row.key !== "year";
      cell(x, y, colW, h, marked ? C.red : background);
      const value = lifeMapCell(item, row.key);
      if (row.key === "year") cellText(ctx, value, x, y, colW, h, { font: ctx.fonts.semi, size: 5.6, color: C.red, bold: true });
      else cellText(ctx, value, x, y, colW, h, GOLD_ROWS.has(row.key) && !marked ? goldNumber : number);
    });
    y += h;
  }
}

function drawFooter(ctx: Ctx) {
  centered(ctx, "https:/www.Thansohuongnghiep.com - Hotline : 0903.891.839", PAGE_W / 2, PAGE_H - 22, { font: ctx.fonts.boldItalic, size: 13, color: C.footer });
}

export type LifeMapPdfOptions = {
  /** Năm tô đỏ cả cột (năm xuất file); ngoài khoảng 0–89 tuổi thì không tô. */
  highlightYear?: number | null;
};

export async function buildLifeMapPdf(map: LifeMap, options: LifeMapPdfOptions = {}): Promise<Uint8Array> {
  const out = await PDFDocument.create();
  // @ts-expect-error fontkit types mismatch pdf-lib's bundled Fontkit interface but is runtime-compatible
  out.registerFontkit(fontkit);
  const [semiBytes, boldItalicBytes, frameBytes] = await Promise.all([
    readFile(path.join(ASSET_DIR, "fonts/Faustina-SemiBold.ttf")),
    readFile(path.join(ASSET_DIR, "fonts/Faustina-BoldItalic.ttf")),
    readFile(path.join(ASSET_DIR, "full/frame.pdf")),
  ]);
  const [swirls] = await out.embedPdf(frameBytes, [0]);
  out.setTitle(`Bản đồ cuộc đời — ${map.displayName}`);
  out.setAuthor("SGEN Education");
  out.setCreator("thansohuongnghiep.com");

  const page = out.addPage([PAGE_W, PAGE_H]);
  // Nhúng nguyên font (fontkit 2 không tạo được bản rút gọn với pdf-lib); file khoảng 1,3 MB.
  const ctx: Ctx = { page, fonts: { semi: await out.embedFont(semiBytes), boldItalic: await out.embedFont(boldItalicBytes) }, keys: new Map() };

  drawFrame(ctx, swirls);
  drawHeader(ctx, map);
  const highlightYear = options.highlightYear ?? null;
  LIFE_MAP_BLOCKS.forEach(([from, to], index) => {
    drawBlock(ctx, map.years.slice(from, to + 1), TABLE.firstTop + index * (blockHeight() + TABLE.gap), highlightYear);
  });
  drawFooter(ctx);
  return out.save();
}
