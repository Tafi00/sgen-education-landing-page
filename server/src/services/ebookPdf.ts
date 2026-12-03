import { calculateLifeMap } from "../../../shared/life-map.js";
import { calculateFullNumerologyReport, type NumerologyFullReport } from "../../../shared/numerology.js";
import type { EbookEdition } from "../../../shared/ebook.js";
import { buildLifeMapPdf } from "./lifeMapPdf.js";
import { buildFullNumerologyPdf } from "./numerologyFullPdf.js";
import { buildNumerologyPdf } from "./numerologyPdf.js";

export type EbookPdfInput = {
  /** Số điện thoại của khách hàng trong hồ sơ (không phải số của tài khoản/mã đang đăng nhập). */
  phone: string;
};

/**
 * Tạo file ebook Thần số học theo loại.
 *
 * - `demo`: bản "Demo 3 chỉ số" — ebook chi tiết chỉ có 3 chỉ số (Sứ mệnh, Đường đời, Đam mê), đúng file PDF 18 trang đang
 *   có trên web. Trang tổng hợp vẫn hiện đầy đủ (xem `DEMO_LOCKS_SUMMARY` nếu sau này cần khóa bớt).
 * - `full`: bản đầy đủ ~73 trang theo Mục lục của bộ PDF gốc — đủ 5 chương, mọi chỉ số đều có trang giới thiệu và trang
 *   luận giải theo con số, cùng biểu đồ chặng đường đời, Ikigai, biểu đồ ngày sinh/họ tên (`numerologyFullPdf.ts`).
 *
 * Cả hai bản đều điền số điện thoại khách hàng vào dòng "ĐIỆN THOẠI" của trang Thông tin cá nhân.
 */
export async function buildEbookPdf(edition: Exclude<EbookEdition, "bando">, report: NumerologyFullReport, input: EbookPdfInput): Promise<Uint8Array> {
  if (edition === "full") return buildFullNumerologyPdf(report, { phone: input.phone });
  return buildNumerologyPdf(report, { phone: input.phone, edition: "demo" });
}

export type ExportFileInput = {
  name: string;
  /** YYYY-MM-DD */
  birthDate: string;
  /** Năm của lần xuất: "Năm cá nhân" của ebook Thần số học và cột tô đỏ của Bản đồ cuộc đời. */
  referenceYear: number;
  phone: string;
};

/** Mọi loại file xuất bằng mã: ebook Thần số học (Demo / đầy đủ) hoặc Bản đồ cuộc đời 1 trang A4. */
export async function buildExportFile(edition: EbookEdition, input: ExportFileInput): Promise<Uint8Array> {
  if (edition === "bando") return buildLifeMapPdf(calculateLifeMap(input.name, input.birthDate), { highlightYear: input.referenceYear });
  return buildEbookPdf(edition, calculateFullNumerologyReport(input.name, input.birthDate, input.referenceYear), { phone: input.phone });
}
