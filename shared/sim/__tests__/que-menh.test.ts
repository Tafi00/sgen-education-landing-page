import { describe, expect, it } from "vitest";
import { THAN_SAT_KEYS, THAN_SAT_LABELS, buildQueMenh, type QueMenhChart } from "../que-menh";

/** Bảng thần sát viết gọn như đọc trên ảnh simkinhdich, hào 6 → hào 1, bỏ các hào trống: "6:Quý 1:Lộc,Mã". */
function thanSatText(chart: QueMenhChart, side: "primary" | "changed") {
  return chart.thanSat[side]
    .map((marks, index) => ({ position: index + 1, labels: THAN_SAT_KEYS.filter((key) => marks[key]).map((key) => THAN_SAT_LABELS[key].short) }))
    .filter((row) => row.labels.length)
    .reverse()
    .map((row) => `${row.position}:${row.labels.join(",")}`)
    .join(" ");
}

const chi = (chart: QueMenhChart, side: "primary" | "changed") => chart.sheet[side].lines.map((line) => line.chi).reverse().join(" ");

// Toàn bộ số liệu dưới đây chép từ ảnh "QUẺ MỆNH CUỘC ĐỜI" của simkinhdich.com/phan-tich-bat-tu (giờ Việt Nam).
describe("lá số quẻ mệnh (theo simkinhdich.com)", () => {
  it("khớp lá số mẫu khách gửi: 3/5/1974 04:00", () => {
    const chart = buildQueMenh({ solarDate: "1974-05-03", time: "04:00" });
    expect(chart.header).toEqual({
      solarDateTime: "3/5/1974 04:00",
      lunarDateTime: "giờ Dần, 12/4/1974",
      canChi: "giờ Bính Dần, ngày Giáp Thìn, tháng Kỷ Tị, năm Giáp Dần",
      solarTerm: "Cốc Vũ",
      nhatThan: "Thìn-Thổ",
      nguyetLenh: "Thìn-Thổ",
    });
    expect(chart.primary).toMatchObject({ name: "Trạch Phong Đại Quá", familyLabel: "HỌ CHẤN (DU HỒN)", trieu: "Dạ mộng kim ngân" });
    expect(chart.changed).toMatchObject({ name: "Trạch Thủy Khốn", familyLabel: "HỌ ĐOÀI (LỤC HỢP)", trieu: "Thoát lăng trừu đề" });
    expect(chart.movingLine).toBe(3);
    expect(chart.phanNgam).toBe(false);
    expect(chart.quaiThanLines).toEqual([]);

    const primary = [...chart.sheet.primary.lines].reverse();
    expect(primary.map((line) => line.theUng)).toEqual(["", "", "Thế", "", "", "Ứng"]);
    expect(primary.map((line) => `${line.lucThan} ${line.chi}`)).toEqual(["Thê Tài Mùi", "Quan Quỷ Dậu", "Phụ Mẫu Hợi", "Quan Quỷ Dậu", "Phụ Mẫu Hợi", "Thê Tài Sửu"]);
    expect(primary.map((line) => line.phucThan)).toEqual(["", "", "Tử-Ngọ", "", "Huynh-Dần", ""]);
    expect(primary.map((line) => `${line.can} ${line.chi} ${line.vuongTuong} ${line.tsNgay}`)).toEqual([
      "Đinh Mùi Vượng Mộ", "Đinh Dậu Tướng Dưỡng", "Đinh Hợi Tử Mộ", "Tân Dậu Tướng Dưỡng", "Tân Hợi Tử Mộ", "Tân Sửu Vượng Mộ",
    ]);
    const changed = [...chart.sheet.changed.lines].reverse();
    expect(changed.map((line) => `${line.lucThan} ${line.chi} ${line.lucThu}${line.tuanKhong ? " K" : ""}`)).toEqual([
      "Thê Tài Mùi Huyền Vũ", "Quan Quỷ Dậu Bạch Hổ", "Phụ Mẫu Hợi Đằng Xà", "Tử Tôn Ngọ Câu Trần", "Thê Tài Thìn Chu Tước", "Huynh Đệ Dần Thanh Long K",
    ]);
    expect(changed.map((line) => `${line.can} ${line.chi} ${line.vuongTuong} ${line.tsNgay}`).slice(3)).toEqual(["Mậu Ngọ Hưu Quan Đới", "Mậu Thìn Vượng Mộ", "Mậu Dần Tù Suy"]);

    expect(thanSatText(chart, "primary")).toBe("6:Quý 5:Đào,Ng.Giải,K.Mộ 3:Đào,Ng.Giải,K.Mộ 1:Quý,Thần Y");
    expect(thanSatText(chart, "changed")).toBe("6:Quý 5:Đào,Ng.Giải,K.Mộ 1:Lộc,Mã");
  });

  it("đổi giờ trong ngày thì đổi quẻ: 06:00 cùng ngày, và ngày hôm sau", () => {
    const morning = buildQueMenh({ solarDate: "1974-05-03", time: "06:00" });
    expect([morning.primary.name, morning.changed.name, morning.movingLine]).toEqual(["Trạch Thủy Khốn", "Thuần Khảm", 4]);
    expect(morning.changed.familyLabel).toBe("HỌ KHẢM (LỤC XUNG)");
    const nextDay = buildQueMenh({ solarDate: "1974-05-04", time: "04:00" });
    expect([nextDay.primary.name, nextDay.changed.name, nextDay.movingLine]).toEqual(["Hỏa Thủy Vị Tế", "Sơn Thủy Mông", 4]);
  });

  it("giờ Tý muộn (từ 23:00) tính sang ngày hôm sau: 20/11/1988 23:30", () => {
    const chart = buildQueMenh({ solarDate: "1988-11-20", time: "23:30" });
    expect(chart.header.solarDateTime).toBe("20/11/1988 23:30");
    expect(chart.header.lunarDateTime).toBe("giờ Tý, 13/10/1988");
    expect(chart.header.canChi).toBe("giờ Bính Tý, ngày Canh Thìn, tháng Quý Hợi, năm Mậu Thìn");
    expect([chart.primary.name, chart.changed.name, chart.movingLine, chart.phanNgam]).toEqual(["Lôi Phong Hằng", "Trạch Phong Đại Quá", 5, true]);
    expect(thanSatText(chart, "primary")).toBe("5:Lộc 4:K.Mộ 3:Đào,N.Giải 1:Quý");
    expect(thanSatText(chart, "changed")).toBe("6:Quý 5:Đào,N.Giải 3:Đào,N.Giải 1:Quý");
  });

  it("năm đổi ở Lập Xuân, dòng Can Chi dùng tháng và năm âm lịch: 5/2/2005 08:00", () => {
    const chart = buildQueMenh({ solarDate: "2005-02-05", time: "08:00" });
    expect(chart.numbers.year).toBe(10); // Dậu: đã qua Lập Xuân dù âm lịch vẫn là năm Giáp Thân.
    expect(chart.header.canChi).toBe("giờ Canh Thìn, ngày Canh Thân, tháng Đinh Sửu, năm Giáp Thân");
    expect(chart.header.lunarDateTime).toBe("giờ Thìn, 27/12/2004");
    expect(chart.header.nguyetLenh).toBe("Dần-Mộc");
    expect([chart.primary.name, chart.primary.familyLabel, chart.changed.name, chart.changed.familyLabel]).toEqual(["Thủy Hỏa Ký Tế", "HỌ KHẢM", "Thủy Sơn Kiển", "HỌ ĐOÀI"]);
    expect(thanSatText(chart, "primary")).toBe("4:Lộc,Ng.Giải 2:Quý 1:Thần Y");
    expect(thanSatText(chart, "changed")).toBe("4:Lộc,Ng.Giải 3:Lộc,Ng.Giải 2:K.Mộ");
  });

  it("tháng nhuận dùng Can Chi của tháng chính: 1/6/2020 09:00", () => {
    const chart = buildQueMenh({ solarDate: "2020-06-01", time: "09:00" });
    expect(chart.header.lunarDateTime).toBe("giờ Tị, 10/4/2020 (nhuận)");
    expect(chart.header.canChi).toBe("giờ Tân Tị, ngày Ất Hợi, tháng Tân Tị, năm Canh Tý");
    expect([chart.primary.name, chart.primary.familyLabel, chart.changed.name]).toEqual(["Sơn Phong Cổ", "HỌ TỐN (QUY HỒN)", "Sơn Thủy Mông"]);
  });

  it("Phản ngâm khi quẻ đơn có hào động biến thành quẻ xung với nó", () => {
    const cases: Array<[string, string, string, string, boolean]> = [
      ["1965-08-25", "14:00", "Thuần Đoài", "Trạch Lôi Tùy", true],
      ["2012-10-15", "07:00", "Sơn Lôi Di", "Sơn Trạch Tổn", true],
      ["2012-10-20", "07:00", "Lôi Thiên Đại Tráng", "Lôi Phong Hằng", true],
      ["2012-01-07", "11:00", "Thủy Phong Tỉnh", "Thủy Thiên Nhu", true],
      ["2012-10-22", "07:00", "Thủy Hỏa Ký Tế", "Thủy Lôi Truân", false],
      ["2012-03-18", "07:00", "Thiên Thủy Tụng", "Thiên Địa Bỉ", false],
    ];
    for (const [solarDate, time, primary, changed, phanNgam] of cases) {
      const chart = buildQueMenh({ solarDate, time });
      expect([chart.primary.name, chart.changed.name, chart.phanNgam]).toEqual([primary, changed, phanNgam]);
    }
  });

  it("Quái thân (QT): Thế dương đếm từ Tý, Thế âm đếm từ Ngọ", () => {
    expect(buildQueMenh({ solarDate: "1996-06-15", time: "10:00" }).quaiThanLines).toEqual([5]); // Quy Muội, Thế âm hào 3 → Thân
    expect(buildQueMenh({ solarDate: "2012-01-05", time: "09:00" }).quaiThanLines).toEqual([2]); // Đại Hữu, Thế dương hào 3 → Dần
    expect(buildQueMenh({ solarDate: "2012-10-01", time: "13:00" }).quaiThanLines).toEqual([5]); // Thuần Tốn, Thế dương hào 6 → Tị
  });

  it("thần sát đủ mười Can ngày và các tháng", () => {
    const cases: Array<[string, string, string, string, string]> = [
      ["1996-06-15", "10:00", "Lôi Trạch Quy Muội", "6:Ng.Giải,K.Mộ 3:K.Mộ 2:Quý,N.Giải 1:Mã,Quý,Thần Y", "6:Mã,Quý,Thần Y 5:K.Mộ 3:K.Mộ 2:Quý,N.Giải 1:Mã,Quý,Thần Y"],
      ["1965-08-25", "14:00", "Thuần Đoài", "5:Lộc,N.Giải 4:Thần Y,Ng.Giải 1:Mã,K.Mộ", "5:Lộc,N.Giải 4:Thần Y,Ng.Giải 2:Quý 1:Đào"],
      ["2012-10-15", "07:00", "Sơn Lôi Di", "6:N.Giải,K.Mộ 5:Quý,Ng.Giải 2:N.Giải,K.Mộ 1:Quý,Ng.Giải", "6:N.Giải,K.Mộ 5:Quý,Ng.Giải 2:K.Mộ"],
      ["2012-10-21", "07:00", "Phong Trạch Trung Phu", "6:Lộc 5:Mã,N.Giải 4:Thần Y 2:Lộc 1:Mã,N.Giải", "6:Lộc 5:Mã,N.Giải 4:Thần Y 1:Quý,Đào,Ng.Giải"],
      ["2012-10-22", "07:00", "Thủy Hỏa Ký Tế", "6:Ng.Giải,K.Mộ 4:N.Giải 3:Quý,K.Mộ", "6:Ng.Giải,K.Mộ 4:N.Giải 2:Mã 1:Ng.Giải,K.Mộ"],
      ["2012-01-07", "11:00", "Thủy Phong Tỉnh", "6:Đào,K.Mộ 4:N.Giải 3:Quý 2:Quý,Thần Y,K.Mộ 1:Ng.Giải", "6:Đào,K.Mộ 4:N.Giải 1:Đào,K.Mộ"],
      ["2012-03-18", "07:00", "Thiên Thủy Tụng", "5:Mã,Ng.Giải 4:Quý 3:Quý 1:Quý,N.Giải,K.Mộ", "5:Mã,Ng.Giải 4:Quý 3:Đào,K.Mộ 2:Lộc"],
      ["2012-07-10", "15:00", "Thiên Trạch Lý", "6:Ng.Giải,K.Mộ 3:K.Mộ 2:Quý,Thần Y,N.Giải 1:Quý", "6:K.Mộ 5:Đào 4:Lộc 3:K.Mộ 2:Quý,Thần Y,N.Giải 1:Quý"],
      ["2012-01-05", "09:00", "Hỏa Thiên Đại Hữu", "6:N.Giải 4:K.Mộ 1:Quý", "6:N.Giải 4:K.Mộ 3:Ng.Giải 2:Lộc,Thần Y 1:N.Giải"],
      ["2012-10-01", "13:00", "Thuần Tốn", "6:Lộc 5:Mã,N.Giải 3:K.Mộ 2:Ng.Giải 1:Thần Y", "6:Lộc 5:Mã,N.Giải 1:Quý,Đào"],
      ["2012-02-03", "13:00", "Thuần Chấn", "5:Mã,K.Mộ 2:Lộc", "6:N.Giải 5:Quý 4:K.Mộ 2:Lộc"],
    ];
    for (const [solarDate, time, name, primary, changed] of cases) {
      const chart = buildQueMenh({ solarDate, time });
      expect({ name: chart.primary.name, primary: thanSatText(chart, "primary"), changed: thanSatText(chart, "changed") }).toEqual({ name, primary, changed });
    }
  });

  it("an Can Chi hào quẻ biến theo Nạp Giáp", () => {
    const chart = buildQueMenh({ solarDate: "2012-10-23", time: "07:00" });
    expect(chi(chart, "primary")).toBe("Dần Tý Tuất Thìn Dần Tý");
    expect(chi(chart, "changed")).toBe("Tị Mùi Dậu Thìn Dần Tý");
    expect(chart.changed.trieu).toBe("Cơ nhân ngộ thực");
  });

  it("tiết khí theo đúng giờ sinh, không làm tròn theo ngày giao tiết", () => {
    // Sương Giáng giao 07:13 ngày 23/10/2012 (giờ Việt Nam): 07:00 vẫn là Hàn Lộ như lá số mẫu.
    expect(buildQueMenh({ solarDate: "2012-10-23", time: "07:00" }).header.solarTerm).toBe("Hàn Lộ");
    expect(buildQueMenh({ solarDate: "2012-10-23", time: "08:00" }).header.solarTerm).toBe("Sương Giáng");
    expect(buildQueMenh({ solarDate: "2012-01-07", time: "11:00" }).header.solarTerm).toBe("Tiểu Hàn");
    const beforeSpring = buildQueMenh({ solarDate: "2012-02-03", time: "13:00" });
    expect([beforeSpring.header.solarTerm, beforeSpring.header.nguyetLenh, beforeSpring.header.canChi]).toEqual([
      "Đại Hàn", "Sửu-Thổ", "giờ Tân Mùi, ngày Giáp Ngọ, tháng Nhâm Dần, năm Nhâm Thìn",
    ]);
  });
});
