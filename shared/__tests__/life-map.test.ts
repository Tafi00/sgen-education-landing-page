import { describe, expect, it } from "vitest";
import { calculateLifeMap, LifeMapInputError, reduceKeepSpecial, splitVietnameseName } from "../life-map";

/**
 * Dòng số của file mẫu khách gửi "Mẫu tính TSh Bản đồ cuộc đời.xlsx" (NGUYỄN THỊ HƯƠNG, 15/06/1978), tuổi 0 → 89.
 * Hàng Vua/Nợ nghiệp của Excel được gõ tay: thiếu tuổi 57 (tổng 14) và ghi 22 ở tuổi 86 (tổng 21) — bộ tính theo tổng.
 */
const EXCEL = {
  spiritual: "5 5 5 5 5 7 7 7 7 7 7 7 3 3 3 7 7 7 7 7 7 7 5 5 5 5 5 5 5 5 5 5 5 5 5 5 5 7 7 7 7 7 7 7 3 3 3 7 7 7 7 7 7 7 5 5 5 5 5 5 5 5 5 5 5 5 5 5 5 7 7 7 7 7 7 7 3 3 3 7 7 7 7 7 7 7 5 5 5 5",
  mental: "2 2 8 8 8 8 8 8 8 8 9 9 9 9 9 9 9 9 9 2 2 8 8 8 8 8 8 8 8 9 9 9 9 9 9 9 9 9 2 2 8 8 8 8 8 8 8 8 9 9 9 9 9 9 9 9 9 2 2 8 8 8 8 8 8 8 8 9 9 9 9 9 9 9 9 9 2 2 8 8 8 8 8 8 8 8 9 9 9 9",
  physical: "8 8 8 8 8 8 8 8 3 3 3 6 6 6 6 6 6 5 5 5 5 5 7 7 7 7 7 7 7 8 8 8 8 8 8 8 8 3 3 3 6 6 6 6 6 6 5 5 5 5 5 7 7 7 7 7 7 7 8 8 8 8 8 8 8 8 3 3 3 6 6 6 6 6 6 5 5 5 5 5 7 7 7 7 7 7 7 8 8 8",
  essenceTotal: "15 15 21 21 21 23 23 23 18 18 19 22 18 18 18 22 22 21 21 14 14 20 20 20 20 20 20 20 20 22 22 22 22 22 22 22 22 19 12 12 21 21 21 21 17 17 16 20 21 21 21 23 23 23 21 21 21 14 15 21 21 21 21 21 21 21 16 17 17 22 22 22 22 22 22 21 10 10 16 20 22 22 22 22 22 22 21 22 22 22",
  essence: "6 6 3 3 3 5 5 5 9 9 1 4 9 9 9 4 4 3 3 5 5 2 2 2 2 2 2 2 2 4 4 4 4 4 4 4 4 1 3 3 3 3 3 3 8 8 7 2 3 3 3 5 5 5 3 3 3 5 6 3 3 3 3 3 3 3 7 8 8 4 4 4 4 4 4 3 1 1 7 2 4 4 4 4 4 4 3 4 4 4",
  master: ". . . . . . . . . . 19 22 . . . 22 22 . . 14 14 . . . . . . . . 22 22 22 22 22 22 22 22 19 . . . . . . . . 16 . . . . . . . . . . . . . . . . . . . 16 . . 22 22 22 22 22 22 . . . 16 . 22 22 22 22 22 22 22 22 22 22",
  personalYear: "1 2 3 4 5 6 7 8 9 1 2 3 4 5 6 7 8 9 1 2 3 4 5 6 7 8 9 1 2 3 4 5 6 7 8 9 1 2 3 4 5 6 7 8 9 1 2 3 4 5 6 7 8 9 1 2 3 4 5 6 7 8 9 1 2 3 4 5 6 7 8 9 1 2 3 4 5 6 7 8 9 1 2 3 4 5 6 7 8 9",
  pinnacle: "3 3 3 3 3 3 3 3 3 3 3 3 3 3 3 3 3 3 3 3 3 3 3 3 3 3 3 3 3 3 3 3 3 3 3 3 13 13 13 13 13 13 13 13 13 7 7 7 7 7 7 7 7 7 13 13 13 13 13 13 13 13 13 13 13 13 13 13 13 13 13 13 13 13 13 13 13 13 13 13 13 13 13 13 13 13 13 13 13 13",
  period: "6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 7 7 7 7 7 7 7 7 7 7 7 7 7 7 7 7 7 7 7 7 7 7 7 7 7 7 7 7 7",
  challenge: "0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1",
};

const row = (text: string) => text.split(" ").map((cell) => (cell === "." ? null : Number(cell)));

describe("Bản đồ cuộc đời — file mẫu NGUYỄN THỊ HƯƠNG 15/06/1978", () => {
  const map = calculateLifeMap("Nguyễn Thị Hương", "1978-06-15");

  it("90 năm, năm thế giới 1978 → 2067, tên tách Họ / Tên lót / Tên", () => {
    expect(map.years).toHaveLength(90);
    expect(map.years[0].year).toBe(1978);
    expect(map.years[89].year).toBe(2067);
    expect(map.nameParts).toEqual({ spiritual: "NGUYỄN", mental: "THỊ", physical: "HƯƠNG" });
    expect(map.birthDateLabel).toBe("15/06/1978");
    expect(map.firstCycleEnd).toBe(35);
  });

  it.each(["spiritual", "mental", "physical"] as const)("dòng chuyển đổi %s khớp Excel", (key) => {
    expect(map.years.map((year) => year[key].value)).toEqual(row(EXCEL[key]));
  });

  it.each(["essenceTotal", "essence", "personalYear", "pinnacle", "period", "challenge"] as const)("dòng %s khớp Excel", (key) => {
    expect(map.years.map((year) => year[key])).toEqual(row(EXCEL[key]));
  });

  it("Vua/Nợ nghiệp theo tổng Bản chất; chỉ khác hai ô Excel gõ tay (tuổi 57 và 86)", () => {
    const expected = row(EXCEL.master);
    expected[57] = 14;
    expected[86] = null;
    expect(map.years.map((year) => year.master)).toEqual(expected);
  });

  it("chữ cái chi phối và năm bắt đầu của từng chữ (dòng chữ của Excel)", () => {
    const starts = (key: "spiritual" | "mental" | "physical") =>
      map.years.filter((year) => year[key].start).map((year) => `${year.age}${year[key].letter}`).slice(0, 7);
    expect(starts("spiritual")).toEqual(["0N", "5G", "12U", "15Y", "22E", "27N", "32N"]);
    expect(starts("mental")).toEqual(["0T", "2H", "10I", "19T", "21H", "29I", "38T"]);
    expect(starts("physical")).toEqual(["0H", "8U", "11O", "17N", "22G", "29H", "37U"]);
  });
});

describe("Bản đồ cuộc đời — trường hợp khác", () => {
  it("không có tên lót: Tinh thần = 0, Bản chất = Tâm linh + Thể chất", () => {
    const map = calculateLifeMap("Lê Na", "1990-11-29");
    expect(map.nameParts.mental).toBe("");
    expect(map.years.every((year) => year.mental.value === 0)).toBe(true);
    expect(map.years[0].essenceTotal).toBe(map.years[0].spiritual.value + map.years[0].physical.value);
  });

  it("tên lót nhiều chữ đọc liền: THỊ THU → T H I T H U", () => {
    const map = calculateLifeMap("Trần Thị Thu Hà", "2000-01-01");
    expect(map.nameParts.mental).toBe("THỊ THU");
    const letters = map.years.filter((year) => year.mental.start).map((year) => year.mental.letter).slice(0, 6);
    expect(letters).toEqual(["T", "H", "I", "T", "H", "U"]);
  });

  it("Giai đoạn giữ số vua / nợ nghiệp: ngày 29 → 11, tháng 11 → 11, năm 1990 → 19", () => {
    const map = calculateLifeMap("Lê Na", "1990-11-29");
    const end1 = map.firstCycleEnd;
    expect(map.years[0].period).toBe(11);
    expect(map.years[end1 + 1].period).toBe(11);
    expect(map.years[end1 + 26].period).toBe(19);
    expect(reduceKeepSpecial(1999)).toBe(1);
    expect(reduceKeepSpecial(1993)).toBe(22);
  });

  it("Thử thách dùng ngày/tháng/năm rút về một chữ số (11 → 2)", () => {
    // 29 → 2, 11 → 2, 1990 → 1: TT1 = 0, TT2 = 1, TT3 = 1, TT4 = 1.
    const map = calculateLifeMap("Lê Na", "1990-11-29");
    const end1 = map.firstCycleEnd;
    expect([map.years[0].challenge, map.years[end1 + 1].challenge, map.years[end1 + 10].challenge, map.years[end1 + 19].challenge]).toEqual([0, 1, 1, 1]);
  });

  it("báo lỗi khi thiếu họ hoặc tên, ngày sinh sai", () => {
    expect(() => splitVietnameseName("Hương")).toThrow(LifeMapInputError);
    expect(() => calculateLifeMap("Nguyễn Hương", "1978-02-30")).toThrow(LifeMapInputError);
  });
});
