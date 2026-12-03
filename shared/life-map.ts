/**
 * "Bản đồ cuộc đời từng năm" (Thần số học) — công thức khách gửi 03/12/2026 kèm file mẫu Excel
 * "Mẫu tính TSh Bản đồ cuộc đời.xlsx" (NGUYỄN THỊ HƯƠNG, 15/06/1978).
 *
 * Mỗi năm tuổi 0–89 có 10 dòng:
 * 1. Chuyển đổi Tâm linh — các chữ của HỌ (chữ đầu tiên của họ tên), mỗi chữ kéo dài số năm bằng trị số của nó
 *    (N = 5 năm, G = 7 năm…), hết chữ thì lặp lại từ đầu.
 * 2. Chuyển đổi Tinh thần — như trên với TÊN LÓT (mọi chữ giữa họ và tên, đọc liền); không có tên lót thì là 0.
 * 3. Chuyển đổi Thể chất — như trên với TÊN (chữ cuối cùng).
 * 4. Bản chất — tổng ba chỉ số trên, rút về một chữ số.
 * 5. Vua/Nợ nghiệp — khi tổng ở mục 4 đúng bằng 11, 22 (số vua) hoặc 13, 14, 16, 19 (nợ nghiệp) thì hiện con số đó.
 * 6. Năm cá nhân — như ebook Thần số học, hiện căn số 1–9.
 * 7. Đỉnh cao — chính là 4 đỉnh của biểu đồ chặng đường đời trong ebook (giữ 11, 22, 13, 14, 16, 19): đỉnh 1 tới tuổi
 *    36 − Đường đời, đỉnh 2 và 3 mỗi đỉnh 9 năm, đỉnh 4 tới hết.
 * 8. Giai đoạn — ngày sinh (cùng khoảng tuổi với đỉnh 1), tháng sinh (25 năm tiếp theo), năm sinh (tới hết); rút gọn
 *    nhưng giữ số vua / nợ nghiệp.
 * 9. Thử thách — |ngày − tháng|, |ngày − năm|, |TT1 − TT2| (cùng khoảng tuổi với đỉnh 1, 2, 3), |tháng − năm| (tới hết);
 *    ngày, tháng, năm rút về một chữ số.
 * 10. Năm thế giới — năm dương lịch của tuổi đó.
 *
 * Chỗ file mẫu và ảnh mẫu khác nhau (đã theo công thức chữ + Excel, chờ khách xác nhận):
 * - Excel tô tay hàng Vua/Nợ nghiệp: thiếu tuổi 57 (tổng 14) và thừa tuổi 86 (tổng 21 nhưng ghi 22). Ở đây theo đúng tổng.
 * - Giai đoạn 2: Excel và lời khách là 25 năm (tuổi 36–60); ảnh mẫu đổi sang giai đoạn 3 từ tuổi 60.
 */
import { letterValue, lifePathTimeline, normalizeName, personalYearFor } from "./numerology";

export const LIFE_MAP_LAST_AGE = 89;
/** Số năm của giai đoạn 2 (tính từ năm sau khi hết giai đoạn 1). */
export const LIFE_MAP_PERIOD2_YEARS = 25;
/** Số vua và số nợ nghiệp được giữ nguyên, không rút gọn. */
export const LIFE_MAP_SPECIAL_NUMBERS: readonly number[] = [11, 13, 14, 16, 19, 22];
const SPECIAL = new Set(LIFE_MAP_SPECIAL_NUMBERS);

/** Một ô chuyển đổi: chữ cái đang chi phối năm đó, trị số, và đây có phải năm đầu của chữ này không. */
export type LifeMapTransit = { letter: string; value: number; start: boolean };

export type LifeMapYear = {
  age: number;
  year: number;
  spiritual: LifeMapTransit;
  mental: LifeMapTransit;
  physical: LifeMapTransit;
  /** Tổng ba chỉ số chuyển đổi (chưa rút gọn). */
  essenceTotal: number;
  /** Bản chất rút về 1–9. */
  essence: number;
  /** 11, 13, 14, 16, 19, 22 khi tổng Bản chất đúng bằng số đó; còn lại null. */
  master: number | null;
  personalYear: number;
  pinnacle: number;
  period: number;
  challenge: number;
};

export type LifeMap = {
  displayName: string;
  /** DD/MM/YYYY */
  birthDateLabel: string;
  birthYear: number;
  /** Phần họ tên dùng cho từng dòng chuyển đổi (chữ hoa, giữ dấu như người dùng nhập). */
  nameParts: { spiritual: string; mental: string; physical: string };
  /** Tuổi cuối của đỉnh 1 / giai đoạn 1 / thử thách 1. */
  firstCycleEnd: number;
  years: LifeMapYear[];
};

/** Dữ liệu nhập không lập được bản đồ; `field` cho biết ô cần sửa. */
export class LifeMapInputError extends Error {
  constructor(
    message: string,
    readonly field: "name" | "birthDate",
  ) {
    super(message);
  }
}

function digitSum(value: number) {
  return [...String(value)].reduce((sum, digit) => sum + Number(digit), 0);
}

/** Rút về một chữ số (11, 22 cũng rút). */
export function reduceToDigit(value: number) {
  let current = Math.abs(value);
  while (current > 9) current = digitSum(current);
  return current;
}

/** Rút gọn nhưng dừng lại khi gặp số vua / nợ nghiệp. */
export function reduceKeepSpecial(value: number) {
  let current = Math.abs(value);
  while (current > 9 && !SPECIAL.has(current)) current = digitSum(current);
  return current;
}

/** Số đứng trước dấu "/" của giá trị ebook: "13/4" → 13, "7" → 7. */
function leading(value: string) {
  return Number(value.split("/")[0]);
}

/** Chữ cái a–z (đã bỏ dấu) của một phần họ tên. */
function letters(part: string) {
  return [...normalizeName(part).replaceAll(" ", "")].filter((letter) => letterValue(letter) > 0);
}

/** Dãy 90 năm của một dòng chuyển đổi: mỗi chữ kéo dài đúng trị số năm, hết chữ thì quay lại chữ đầu. */
function transitTimeline(chars: string[]): LifeMapTransit[] {
  const cells: LifeMapTransit[] = [];
  if (!chars.length) return Array.from({ length: LIFE_MAP_LAST_AGE + 1 }, () => ({ letter: "", value: 0, start: false }));
  for (let index = 0; cells.length <= LIFE_MAP_LAST_AGE; index += 1) {
    const letter = chars[index % chars.length];
    const value = letterValue(letter);
    for (let step = 0; step < value && cells.length <= LIFE_MAP_LAST_AGE; step += 1) cells.push({ letter: letter.toUpperCase(), value, start: step === 0 });
  }
  return cells;
}

function parseBirth(birthDate: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(birthDate);
  if (!match) throw new LifeMapInputError("Ngày sinh không hợp lệ.", "birthDate");
  const [year, month, day] = match.slice(1).map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (year < 1900 || year > 2100 || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) throw new LifeMapInputError("Ngày sinh không hợp lệ.", "birthDate");
  return { year, month, day };
}

/** Tách họ tên Việt: chữ đầu là Họ, chữ cuối là Tên, phần giữa là Tên lót. */
export function splitVietnameseName(fullName: string) {
  const words = fullName.trim().replace(/\s+/g, " ").split(" ").filter((word) => letters(word).length > 0);
  if (words.length < 2) throw new LifeMapInputError("Vui lòng nhập đầy đủ họ và tên (ít nhất họ và tên, ví dụ: Nguyễn Thị Hương).", "name");
  return { spiritual: words[0], mental: words.slice(1, -1).join(" "), physical: words[words.length - 1] };
}

export function calculateLifeMap(fullName: string, birthDate: string): LifeMap {
  const displayName = fullName.trim().replace(/\s+/g, " ");
  const birth = parseBirth(birthDate);
  const parts = splitVietnameseName(displayName);
  const spiritual = transitTimeline(letters(parts.spiritual));
  const mental = transitTimeline(letters(parts.mental));
  const physical = transitTimeline(letters(parts.physical));

  const { pinnacles, firstPinnacleEnd } = lifePathTimeline(birthDate);
  const end1 = firstPinnacleEnd;
  const cycle = (age: number) => (age <= end1 ? 0 : age <= end1 + 9 ? 1 : age <= end1 + 18 ? 2 : 3);

  const day = reduceToDigit(birth.day);
  const month = reduceToDigit(birth.month);
  const year = reduceToDigit(birth.year);
  const challenge1 = Math.abs(day - month);
  const challenge2 = Math.abs(day - year);
  const challenges = [challenge1, challenge2, Math.abs(challenge1 - challenge2), Math.abs(month - year)];
  const periods = [reduceKeepSpecial(birth.day), reduceKeepSpecial(birth.month), reduceKeepSpecial(birth.year)];

  const years: LifeMapYear[] = [];
  for (let age = 0; age <= LIFE_MAP_LAST_AGE; age += 1) {
    const essenceTotal = spiritual[age].value + mental[age].value + physical[age].value;
    years.push({
      age,
      year: birth.year + age,
      spiritual: spiritual[age],
      mental: mental[age],
      physical: physical[age],
      essenceTotal,
      essence: reduceToDigit(essenceTotal),
      master: SPECIAL.has(essenceTotal) ? essenceTotal : null,
      personalYear: reduceToDigit(leading(personalYearFor(birthDate, birth.year + age))),
      pinnacle: leading(pinnacles[cycle(age)]),
      period: periods[age <= end1 ? 0 : age <= end1 + LIFE_MAP_PERIOD2_YEARS ? 1 : 2],
      challenge: challenges[cycle(age)],
    });
  }

  return {
    displayName,
    birthDateLabel: `${String(birth.day).padStart(2, "0")}/${String(birth.month).padStart(2, "0")}/${birth.year}`,
    birthYear: birth.year,
    nameParts: { spiritual: parts.spiritual.toLocaleUpperCase("vi"), mental: parts.mental.toLocaleUpperCase("vi"), physical: parts.physical.toLocaleUpperCase("vi") },
    firstCycleEnd: end1,
    years,
  };
}

/**
 * Trang tra cứu trên web chỉ hiện khối đầu (0–29 tuổi), giống Thần số học chỉ hiện 8 chỉ số chủ đạo: bản đầy đủ 0–89
 * tuổi nằm trong file xuất bằng mã BDCD. Máy chủ không gửi số liệu các năm sau xuống trình duyệt.
 */
export const LIFE_MAP_WEB_PREVIEW_AGES = 30;

/** Ba khối 30 năm như trang mẫu: 0–29, 30–59, 60–89. */
export const LIFE_MAP_BLOCKS: ReadonlyArray<readonly [from: number, to: number]> = [
  [0, 29],
  [30, 59],
  [60, 89],
];

/** Tên các dòng theo đúng trang mẫu (xuống dòng ở `\n`). */
export const LIFE_MAP_ROWS = [
  { key: "spiritual", label: "Chuyển đổi\nTâm Linh" },
  { key: "mental", label: "Chuyển đổi\nTinh Thần" },
  { key: "physical", label: "Chuyển đổi\nThể Chất" },
  { key: "essence", label: "Chỉ số Bản\nChất" },
  { key: "master", label: "Chỉ số Vua/\nNợ Nghiệp" },
  { key: "personalYear", label: "Năm Cá\nNhân" },
  { key: "pinnacle", label: "Đỉnh cao" },
  { key: "period", label: "Giai đoạn" },
  { key: "challenge", label: "Thử thách" },
  { key: "year", label: "Năm Thế\nGiới" },
] as const;

export type LifeMapRowKey = (typeof LIFE_MAP_ROWS)[number]["key"];

/** Chữ trong ô của một dòng (Vua/Nợ nghiệp trống khi không có). */
export function lifeMapCell(year: LifeMapYear, key: LifeMapRowKey): string {
  switch (key) {
    case "spiritual":
    case "mental":
    case "physical":
      return String(year[key].value);
    case "master":
      return year.master === null ? "" : String(year.master);
    default:
      return String(year[key]);
  }
}
