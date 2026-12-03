import { PDFDocument } from "pdf-lib";
import { describe, expect, it } from "vitest";
import { buildExportFile } from "../services/ebookPdf";
import { ebookFilename } from "../services/ebookExports";

describe("file Bản đồ cuộc đời", () => {
  it("1 trang A4 dọc, tiêu đề tài liệu có họ tên", async () => {
    const bytes = await buildExportFile("bando", { name: "Nguyễn Thị Hương", birthDate: "1978-06-15", referenceYear: 2024, phone: "0903891839" });
    const pdf = await PDFDocument.load(bytes);
    expect(pdf.getPageCount()).toBe(1);
    const { width, height } = pdf.getPage(0).getSize();
    expect(Math.round(width)).toBe(596);
    expect(Math.round(height)).toBe(842);
    expect(pdf.getTitle()).toBe("Bản đồ cuộc đời — Nguyễn Thị Hương");
  });

  it("năm xuất ngoài 0–89 tuổi vẫn dựng được (không tô cột nào)", async () => {
    const bytes = await buildExportFile("bando", { name: "Lê Na", birthDate: "1930-01-01", referenceYear: 2026, phone: "0903891839" });
    expect((await PDFDocument.load(bytes)).getPageCount()).toBe(1);
  });

  it("tên file không dấu, khác tên ebook Thần số học", () => {
    expect(ebookFilename("bando", "Nguyễn Thị Hương")).toBe("ban-do-cuoc-doi-nguyen-thi-huong.pdf");
    expect(ebookFilename("full", "Nguyễn Thị Hương")).toBe("ebook-than-so-hoc-day-du-nguyen-thi-huong.pdf");
  });
});
