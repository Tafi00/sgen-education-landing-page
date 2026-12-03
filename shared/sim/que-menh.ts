/**
 * Lá số quẻ mệnh cuộc đời theo cách lập của simkinhdich.com (trang "phan-tich-bat-tu", ảnh "QUẺ MỆNH CUỘC ĐỜI"),
 * khách yêu cầu đặt dưới lá số Tứ trụ (12/2026). Công thức dò ngược từ các lá số mẫu của trang đó:
 *
 * - Y: số Địa chi của năm theo tiết khí (đổi năm ở Lập Xuân), Tý = 1 … Hợi = 12.
 * - M: số tháng theo tiết khí, tháng Dần = 1 … tháng Sửu = 12.
 * - D: ngày âm lịch; sinh từ 23:00 (giờ Tý muộn) tính sang ngày hôm sau.
 * - H: số Địa chi của giờ, giờ Tý (23:00–00:59) = 1.
 * - Quẻ thượng = (Y + M + D) mod 8, quẻ hạ = (Y + M + D + H) mod 8 (dư 0 lấy 8), số Tiên thiên Càn 1 … Khôn 8.
 * - Hào động = (Y + M + D + H) mod 6 (dư 0 lấy 6). Giới tính không ảnh hưởng.
 *
 * Phần an quẻ (Lục Thân, Thế Ứng, Phục Thần, Tuần Không, Lục Thú, Vượng Suy, Trường Sinh) dùng lại
 * {@link buildLucHaoSheet} của Luận sim; module này thêm Quái thân, Phản ngâm, tên họ quẻ, triệu quẻ và bảng thần sát.
 */
import { getExactSolarTerm, getFourPillars, getLunarDate } from "../menh-thu/metaphysics.js";
import { CAN_NAMES, CHI_NAMES, LOOKUP, NH_KHAC, TRI_BITS, bitsToTri, buildLucHaoSheet, getHexagramPalaceAndTheUng, type SimLucHaoData } from "./sim-phong-thuy-engine";

type Element = "Kim" | "Mộc" | "Thủy" | "Hỏa" | "Thổ";

const BRANCH_ELEMENT: Record<string, Element> = {
  Tý: "Thủy", Sửu: "Thổ", Dần: "Mộc", Mão: "Mộc", Thìn: "Thổ", Tị: "Hỏa",
  Ngọ: "Hỏa", Mùi: "Thổ", Thân: "Kim", Dậu: "Kim", Tuất: "Thổ", Hợi: "Thủy",
};
const STEM_ELEMENT: Record<string, Element> = {
  Giáp: "Mộc", Ất: "Mộc", Bính: "Hỏa", Đinh: "Hỏa", Mậu: "Thổ", Kỷ: "Thổ", Canh: "Kim", Tân: "Kim", Nhâm: "Thủy", Quý: "Thủy",
};

/** Triệu (tượng) 64 quẻ theo số thứ tự Văn Vương, chép theo simkinhdich.com. */
export const QUE_MENH_TRIEU: Record<number, string> = {
  1: "Khốn long đắc thủy", 2: "Ngạ hổ đắc thực", 3: "Loạn ti vô đầu", 4: "Tiểu quỷ thâu tiền",
  5: "Minh châu xuất thổ", 6: "Nhị nhân tranh lộ", 7: "Mã đáo thành công", 8: "Thuận phong hành thuyền",
  9: "Mật vân bất vũ", 10: "Phượng minh kỳ sơn", 11: "Hỷ báo tam nguyên", 12: "Hổ lạc hãm khanh",
  13: "Tiên nhân chỉ lộ", 14: "Nhuyễn mộc nô tước", 15: "Nhị nhân phân kim", 16: "Thanh long đắc vị",
  17: "Bộ bộ đăng cao", 18: "Thôi ma phần đạo", 19: "Phát chánh thi nhân", 20: "Hạn bồng phùng hà",
  21: "Cơ nhân ngộ thực", 22: "Hỷ khí doanh môn", 23: "Ưng thước đồng lâm", 24: "Phu thê phản phục",
  25: "Điểu bị lao lung", 26: "Trận thế đắc khai", 27: "Vị thủy phỏng hiền", 28: "Dạ mộng kim ngân",
  29: "Thủy để lao nguyệt", 30: "Thiên quan tứ phước", 31: "Manh nha xuất thổ", 32: "Ngư lai tràng võng",
  33: "Nùng vân tế nhật", 34: "Công sư đắc mộc", 35: "Sừ địa đắc kim", 36: "Quá giang chiết kiều",
  37: "Cảnh lý quan hoa", 38: "Phản mại trư dương", 39: "Vũ tuyết tải đồ", 40: "Ngũ quan thoát nạn",
  41: "Thôi xa phí lực", 42: "Khô mộc khai hoa", 43: "Du phong thoát võng", 44: "Tha hương ngộ hữu",
  45: "Ngư lý hóa long", 46: "Chỉ nhật cao thăng", 47: "Thoát lăng trừu đề", 48: "Khô tỉnh sanh tuyền",
  49: "Hạn miêu đắc vũ", 50: "Ngư ông đắc lợi", 51: "Kim chung dạ tràng", 52: "Nhân đoản táo cao",
  53: "Tuấn mã xuất lung", 54: "Duyên mộc cầu ngư", 55: "Cổ kính trùng minh", 56: "Túc điểu phần sào",
  57: "Châu đắc thuận phong", 58: "Chẩn thủy hòa nê", 59: "Cách hà vọng kim", 60: "Trảm tướng phong thần",
  61: "Hành tẩu bạc băng", 62: "Cấp quá độc kiều", 63: "Kim bảng đề danh", 64: "Tiểu nhân hãm hại",
};

/** Quẻ Du hồn / Quy hồn của tám cung, khóa "thượng_hạ" theo số Tiên thiên. */
const DU_HON = new Set(["3_8", "8_3", "5_2", "2_5", "7_4", "1_6", "6_1", "4_7"]);
const QUY_HON = new Set(["3_1", "8_6", "5_7", "2_4", "7_5", "1_3", "6_8", "4_2"]);
/** Lục xung: tám quẻ Thuần cùng Thiên Lôi Vô Vọng, Lôi Thiên Đại Tráng. Lục hợp: Bĩ, Thái, Khốn, Tiết, Lữ, Bí, Dự, Phục. */
const LUC_XUNG = new Set(["1_1", "2_2", "3_3", "4_4", "5_5", "6_6", "7_7", "8_8", "1_4", "4_1"]);
const LUC_HOP = new Set(["1_8", "8_1", "2_6", "6_2", "3_7", "7_3", "4_8", "8_4"]);
/** Cặp quẻ đơn xung nhau theo Hậu thiên: quẻ đơn có hào động biến thành quẻ xung với nó là Phản ngâm. */
const PHAN_NGAM_PAIRS = [[1, 5], [6, 3], [7, 8], [4, 2]];

export const THAN_SAT_KEYS = ["loc", "ma", "quy", "dao", "thanY", "nguyetGiai", "nhatGiai", "khoMo"] as const;
export type ThanSatKey = (typeof THAN_SAT_KEYS)[number];
export const THAN_SAT_LABELS: Record<ThanSatKey, { short: string; full: string }> = {
  loc: { short: "Lộc", full: "Lộc thần" },
  ma: { short: "Mã", full: "Dịch mã" },
  quy: { short: "Quý", full: "Quý nhân" },
  dao: { short: "Đào", full: "Đào hoa" },
  thanY: { short: "Thần Y", full: "Thần y" },
  nguyetGiai: { short: "Ng.Giải", full: "Nguyệt giải" },
  nhatGiai: { short: "N.Giải", full: "Nhật giải" },
  khoMo: { short: "K.Mộ", full: "Khắc mộ" },
};

/** Lộc theo Can ngày. */
const LOC: Record<string, string> = { Giáp: "Dần", Ất: "Mão", Bính: "Tị", Đinh: "Ngọ", Mậu: "Tị", Kỷ: "Ngọ", Canh: "Thân", Tân: "Dậu", Nhâm: "Hợi", Quý: "Tý" };
/**
 * Quý nhân theo Can ngày. Ngày Mậu simkinhdich đặt ở Dần, Ngọ (như ngày Tân), không phải Sửu, Mùi:
 * lá số 18/3/2012 07:00 ngày Mậu Dần đánh Quý ở hào Ngọ, Dần và bỏ trống hào Mùi.
 */
const QUY_NHAN: Record<string, string[]> = {
  Giáp: ["Sửu", "Mùi"], Canh: ["Sửu", "Mùi"], Ất: ["Tý", "Thân"], Kỷ: ["Tý", "Thân"], Bính: ["Hợi", "Dậu"], Đinh: ["Hợi", "Dậu"],
  Nhâm: ["Tị", "Mão"], Quý: ["Tị", "Mão"], Tân: ["Dần", "Ngọ"], Mậu: ["Dần", "Ngọ"],
};
/** Nhật giải theo hành của Can ngày (đủ mười Can đã đối chiếu với simkinhdich: Giáp Ất Tị, Bính Đinh Thân, Mậu Kỷ Dần …). */
const NHAT_GIAI: Record<Element, string> = { Mộc: "Tị", Hỏa: "Thân", Thổ: "Dần", Kim: "Dậu", Thủy: "Mão" };
/** Dịch mã, Đào hoa theo Chi ngày (nhóm tam hợp). */
const MA_BY_GROUP: Record<string, string> = { Thân: "Dần", Tý: "Dần", Thìn: "Dần", Dần: "Thân", Ngọ: "Thân", Tuất: "Thân", Tị: "Hợi", Dậu: "Hợi", Sửu: "Hợi", Hợi: "Tị", Mão: "Tị", Mùi: "Tị" };
const DAO_BY_GROUP: Record<string, string> = { Thân: "Dậu", Tý: "Dậu", Thìn: "Dậu", Dần: "Mão", Ngọ: "Mão", Tuất: "Mão", Tị: "Ngọ", Dậu: "Ngọ", Sửu: "Ngọ", Hợi: "Tý", Mão: "Tý", Mùi: "Tý" };
/** Thần y theo tháng tiết khí (tháng Dần = 1), vòng năm tháng: Mão, Hợi, Sửu, Mùi, Tị. */
const THAN_Y_CYCLE = ["Mão", "Hợi", "Sửu", "Mùi", "Tị"];
/** Nguyệt giải theo cặp tháng tiết khí: tháng 1–2 Thân, 3–4 Dậu … 11–12 Sửu. */
const NGUYET_GIAI_BY_PAIR = ["Thân", "Dậu", "Tuất", "Hợi", "Tý", "Sửu"];

export interface QueMenhInput {
  /** Ngày sinh dương lịch YYYY-MM-DD. */
  solarDate: string;
  /** Giờ sinh HH:mm theo đồng hồ (giờ hành chính, không hiệu chỉnh kinh độ, như simkinhdich). */
  time: string;
}

export interface QueMenhHexagram {
  number: number;
  name: string;
  /** "HỌ CHẤN (DU HỒN)" như dưới hình quẻ trên lá số mẫu. */
  familyLabel: string;
  trieu: string;
}

export interface QueMenhChart {
  /** Dòng đầu lá số: "3/5/1974 04:00", "giờ Dần, 12/4/1974", "giờ Bính Dần, ngày Giáp Thìn, tháng Kỷ Tị, năm Giáp Dần". */
  header: { solarDateTime: string; lunarDateTime: string; canChi: string; solarTerm: string; nhatThan: string; nguyetLenh: string };
  numbers: { year: number; month: number; day: number; hour: number };
  movingLine: number;
  phanNgam: boolean;
  primary: QueMenhHexagram;
  changed: QueMenhHexagram;
  /** Lá Lục Hào dùng chung với Luận sim; `lines[i]` là hào i + 1 (từ dưới lên). */
  sheet: SimLucHaoData;
  /** Hào của quẻ chủ mang Quái thân (đánh "QT" ở cột Q.Thần). */
  quaiThanLines: number[];
  /** Thần sát từng hào, chỉ số mảng = hào - 1. */
  thanSat: { primary: Record<ThanSatKey, boolean>[]; changed: Record<ThanSatKey, boolean>[] };
}

const pad2 = (value: number) => String(value).padStart(2, "0");
const mod = (value: number, base: number) => ((value % base) + base) % base || base;

function nextDayIso(isoDate: string) {
  const [year, month, day] = isoDate.split("-").map(Number);
  const next = new Date(Date.UTC(year, month - 1, day + 1));
  return `${next.getUTCFullYear()}-${pad2(next.getUTCMonth() + 1)}-${pad2(next.getUTCDate())}`;
}

/** Can Chi tháng âm lịch: tháng Giêng năm Giáp/Kỷ là Bính Dần; tháng nhuận dùng Can Chi của tháng chính. */
function lunarMonthCanChi(lunarYearStem: string, lunarMonth: number) {
  const firstStem = ((CAN_NAMES.indexOf(lunarYearStem) % 5) * 2 + 2) % 10;
  return `${CAN_NAMES[(firstStem + lunarMonth - 1) % 10]} ${CHI_NAMES[(lunarMonth + 1) % 12]}`;
}

function familyLabel(upper: number, lower: number) {
  const key = `${upper}_${lower}`;
  const palace = getHexagramPalaceAndTheUng(upper, lower).palace.toLocaleUpperCase("vi-VN");
  const kind = DU_HON.has(key) ? "DU HỒN" : QUY_HON.has(key) ? "QUY HỒN" : LUC_XUNG.has(key) ? "LỤC XUNG" : LUC_HOP.has(key) ? "LỤC HỢP" : "";
  return kind ? `HỌ ${palace} (${kind})` : `HỌ ${palace}`;
}

function thanSatFor(branch: string, ctx: { dayStem: string; dayBranch: string; month: number }): Record<ThanSatKey, boolean> {
  const dayElement = STEM_ELEMENT[ctx.dayStem];
  return {
    loc: LOC[ctx.dayStem] === branch,
    ma: MA_BY_GROUP[ctx.dayBranch] === branch,
    quy: (QUY_NHAN[ctx.dayStem] ?? []).includes(branch),
    dao: DAO_BY_GROUP[ctx.dayBranch] === branch,
    thanY: THAN_Y_CYCLE[(ctx.month - 1) % 5] === branch,
    nguyetGiai: NGUYET_GIAI_BY_PAIR[Math.floor((ctx.month - 1) / 2)] === branch,
    nhatGiai: NHAT_GIAI[dayElement] === branch,
    khoMo: NH_KHAC[BRANCH_ELEMENT[branch]] === dayElement,
  };
}

export function isValidQueMenhInput({ solarDate, time }: QueMenhInput) {
  return /^\d{4}-\d{2}-\d{2}$/.test(solarDate) && /^\d{2}:\d{2}$/.test(time) && Number(time.slice(0, 2)) < 24;
}

export function buildQueMenh({ solarDate, time }: QueMenhInput): QueMenhChart {
  const [hour, minute] = time.split(":").map(Number);
  // Giờ Tý muộn thuộc ngày hôm sau (trang mẫu: 20/11/1988 23:30 là ngày Canh Thìn, âm lịch 13/10).
  const lateRat = hour >= 23;
  const pillarDate = lateRat ? nextDayIso(solarDate) : solarDate;
  const pillarTime = lateRat ? `00:${pad2(minute)}` : time;
  const fourPillars = getFourPillars(pillarDate, pillarTime, 105.833, 7, "civil");
  const [yearPillar, monthPillar, dayPillar, hourPillar] = fourPillars.pillars;
  const lunar = getLunarDate(pillarDate);

  const numbers = {
    year: CHI_NAMES.indexOf(yearPillar.branch) + 1,
    month: ((CHI_NAMES.indexOf(monthPillar.branch) - 2 + 12) % 12) + 1,
    day: lunar.day,
    hour: (Math.floor((hour + 1) / 2) % 12) + 1,
  };
  const upper = mod(numbers.year + numbers.month + numbers.day, 8);
  const total = numbers.year + numbers.month + numbers.day + numbers.hour;
  const lower = mod(total, 8);
  const movingLine = mod(total, 6);
  const lines = [...TRI_BITS[lower], ...TRI_BITS[upper]];

  const sheet = buildLucHaoSheet({ lines, movingLines: [movingLine], solarDate: pillarDate, time: pillarTime });
  const changedLines = lines.map((value, index) => (index + 1 === movingLine ? 1 - value : value));
  const changedUpper = bitsToTri(changedLines.slice(3, 6));
  const changedLower = bitsToTri(changedLines.slice(0, 3));

  const movingTrigram = movingLine <= 3 ? [lower, changedLower] : [upper, changedUpper];
  const phanNgam = PHAN_NGAM_PAIRS.some(([a, b]) => (movingTrigram[0] === a && movingTrigram[1] === b) || (movingTrigram[0] === b && movingTrigram[1] === a));

  // Quái thân: Thế hào dương đếm từ Tý ở hào 1, Thế hào âm đếm từ Ngọ, đến hào Thế.
  const theLine = sheet.primary.theLine;
  const quaiThan = CHI_NAMES[(theLine - 1 + (lines[theLine - 1] === 1 ? 0 : 6)) % 12];
  const quaiThanLines = sheet.primary.lines.filter((line) => line.chi === quaiThan).map((line) => line.position);

  const ctx = { dayStem: dayPillar.stem, dayBranch: dayPillar.branch, month: numbers.month };
  const primaryNumber = LOOKUP[upper][lower];
  const changedNumber = LOOKUP[changedUpper][changedLower];
  const [solarYear, solarMonth, solarDay] = solarDate.split("-").map(Number);
  const lunarYearStem = lunar.yearGanZhi.split(" ")[0];

  return {
    header: {
      solarDateTime: `${solarDay}/${solarMonth}/${solarYear} ${time}`,
      lunarDateTime: `giờ ${hourPillar.branch}, ${lunar.day}/${lunar.month}/${lunar.year}${lunar.leap ? " (nhuận)" : ""}`,
      canChi: `giờ ${hourPillar.stem} ${hourPillar.branch}, ngày ${dayPillar.stem} ${dayPillar.branch}, tháng ${lunarMonthCanChi(lunarYearStem, lunar.month)}, năm ${lunar.yearGanZhi}`,
      // Theo đúng giờ sinh như simkinhdich (23/10/2012 07:00 là Hàn Lộ), không làm tròn theo ngày giao tiết.
      solarTerm: getExactSolarTerm(solarDate, time),
      nhatThan: `${dayPillar.branch}-${BRANCH_ELEMENT[dayPillar.branch]}`,
      nguyetLenh: `${monthPillar.branch}-${BRANCH_ELEMENT[monthPillar.branch]}`,
    },
    numbers,
    movingLine,
    phanNgam,
    primary: { number: primaryNumber, name: sheet.primary.name, familyLabel: familyLabel(upper, lower), trieu: QUE_MENH_TRIEU[primaryNumber] ?? "" },
    changed: { number: changedNumber, name: sheet.changed.name, familyLabel: familyLabel(changedUpper, changedLower), trieu: QUE_MENH_TRIEU[changedNumber] ?? "" },
    sheet,
    quaiThanLines,
    thanSat: {
      primary: sheet.primary.lines.map((line) => thanSatFor(line.chi, ctx)),
      changed: sheet.changed.lines.map((line) => thanSatFor(line.chi, ctx)),
    },
  };
}
