/**
 * Tra cứu "Bản đồ cuộc đời từng năm" (`/tra-cuu/ban-do-cuoc-doi`) — khách yêu cầu 03/12/2026, menu Tra cứu Thần số học.
 *
 * Nhập họ tên + ngày sinh → máy chủ trả khối đầu 0–29 tuổi (`LIFE_MAP_WEB_PREVIEW_AGES`); hai khối 30–59, 60–89 khoá lại
 * và mời xuất file PDF A4 đầy đủ bằng mã BDCD ở trang /ebook (hồ sơ được giữ qua `saveEbookDraft`, loại file "bando").
 */
import { useRef, useState, type CSSProperties, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { AlertTriangle, CalendarDays, Download, Loader2, Map as MapIcon, Phone, Search, ShieldCheck, UserRound } from "lucide-react";
import { api, ApiError, errorMessage } from "../../api/client";
import { saveEbookDraft } from "../../app/ebookDraft";
import { TextField } from "../../components/form/Field";
import { LifeMapBlock } from "../../components/lookup/LifeMapTable";
import { LookupNavTabs } from "../../components/lookup/LookupNavTabs";
import { Button } from "../../components/ui/Button";
import { ExpertContactBar } from "../../components/ui/ExpertCallout";
import { Eyebrow } from "../../components/ui/Eyebrow";
import { Callout, ToolHeader } from "../../components/ui/Layout";
import { useToast } from "../../components/ui/Toast";
import { LIFE_MAP_BLOCKS, type LifeMap } from "../../../shared/life-map";
import { normalizePhone } from "../../../shared/phone";
import "../../styles/life-map.css";

const PAGE_STYLE = {
  "--page-dark-bg": "url(/assets/backgrounds/cosmic-dark-clean.webp)",
  backgroundColor: "#07032e",
  backgroundImage: "radial-gradient(circle at 75% 18%, rgba(132, 60, 245, 0.22), transparent 45%), radial-gradient(circle at 25% 45%, rgba(90, 34, 232, 0.18), transparent 40%), var(--page-dark-bg)",
  backgroundPosition: "center top",
  backgroundSize: "cover",
} as CSSProperties;

/** Ý nghĩa ngắn của từng dòng, theo công thức khách gửi. */
const ROW_GUIDE: Array<[title: string, text: string]> = [
  ["Chuyển đổi Tâm linh", "Theo từng chữ cái của Họ; mỗi chữ chi phối số năm bằng trị số của nó."],
  ["Chuyển đổi Tinh thần", "Theo các chữ của Tên lót (không có tên lót thì là 0)."],
  ["Chuyển đổi Thể chất", "Theo các chữ của Tên."],
  ["Chỉ số Bản chất", "Tổng ba chỉ số chuyển đổi của năm đó."],
  ["Chỉ số Vua / Nợ nghiệp", "Năm có tổng Bản chất là 11, 22 hoặc 13, 14, 16, 19."],
  ["Năm cá nhân", "Ngày sinh + tháng sinh + năm thế giới."],
  ["Đỉnh cao", "Bốn đỉnh của chặng đường đời theo từng chu kỳ."],
  ["Giai đoạn", "Ngày sinh → tháng sinh (25 năm) → năm sinh."],
  ["Thử thách", "Hiệu số ngày – tháng – năm sinh theo từng chu kỳ."],
  ["Năm thế giới", "Năm dương lịch từ khi sinh ra (0 tuổi) đến 89 tuổi."],
];

type Preview = { map: LifeMap; previewAges: number; totalAges: number };
type FieldErrors = { name?: string; birthDate?: string; phone?: string };

function fieldErrorsFrom(error: unknown): FieldErrors {
  const result: FieldErrors = {};
  if (!(error instanceof ApiError)) return result;
  for (const field of error.fields) {
    const key = field.path.split(".").pop();
    if ((key === "name" || key === "birthDate") && !result[key]) result[key] = field.message;
  }
  return result;
}

export function LifeMapPage() {
  const toast = useToast();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [phone, setPhone] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState<Preview | null>(null);
  const [submittedPhone, setSubmittedPhone] = useState("");
  const resultRef = useRef<HTMLDivElement>(null);
  const currentYear = new Date().getFullYear();

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const errors: FieldErrors = {};
    if (name.trim().split(/\s+/).filter(Boolean).length < 2) errors.name = "Vui lòng nhập đầy đủ họ và tên (ví dụ: Nguyễn Thị Hương).";
    if (!/^\d{4}-\d{2}-\d{2}$/.test(birthDate)) errors.birthDate = "Vui lòng chọn ngày sinh dương lịch.";
    const phoneResult = phone.trim() ? normalizePhone(phone) : null;
    if (phoneResult && !phoneResult.ok) errors.phone = phoneResult.message;
    setFieldErrors(errors);
    if (Object.keys(errors).length) return;

    setLoading(true);
    setError("");
    try {
      const data = await api.post<Preview>("/api/lookups/ban-do-cuoc-doi", { name: name.trim(), birthDate });
      setPreview(data);
      setSubmittedPhone(phoneResult?.ok ? phoneResult.value : "");
      requestAnimationFrame(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
    } catch (caught) {
      const fields = fieldErrorsFrom(caught);
      if (Object.keys(fields).length) setFieldErrors(fields);
      else {
        setError(errorMessage(caught));
        toast.error("Không lập được bản đồ", errorMessage(caught));
      }
    } finally {
      setLoading(false);
    }
  };

  /** Giữ hồ sơ rồi sang trang /ebook để nhập mã BDCD và xuất file PDF đầy đủ. */
  const exportFile = () => {
    if (!preview) return;
    saveEbookDraft({ name: preview.map.displayName, birthDate, phone: submittedPhone, edition: "bando" });
    navigate("/ebook?loai=ban-do");
  };

  const map = preview?.map;
  const nowAge = map ? currentYear - map.birthYear : -1;
  const exportButton = (
    <Button variant="primary" onClick={exportFile}>
      <Download aria-hidden="true" /> Xuất file PDF Bản đồ cuộc đời
    </Button>
  );

  return (
    <div className="numerology-lookup-page life-map-page" style={PAGE_STYLE}>
      <div className="container numerology-hero-container">
        <LookupNavTabs activeKey="lifeMap" />

        <ToolHeader
          eyebrow="Thần số học · Bản đồ cuộc đời"
          eyebrowIcon={MapIcon}
          title="Bản đồ cuộc đời"
          accent="từng năm"
          description="Xem năng lượng chi phối từng năm từ 0 đến 89 tuổi: chuyển đổi Tâm linh – Tinh thần – Thể chất, Bản chất, Năm cá nhân, Đỉnh cao, Giai đoạn và Thử thách."
        />

        <div className="lookup-form-center-wrap">
          <form className="lookup-card lookup-form-center" onSubmit={submit} noValidate>
            <div className="lookup-form-center__head">
              <Eyebrow variant="pill" icon={MapIcon}>Nhập thông tin tra cứu</Eyebrow>
              <h2>Bản đồ cuộc đời cá nhân</h2>
              <p>Nhập đúng họ tên khai sinh (đủ Họ, Tên lót, Tên) và ngày sinh dương lịch.</p>
            </div>
            <div className="form-grid">
              <TextField
                label="Họ và tên khai sinh"
                required
                autoComplete="name"
                placeholder="Ví dụ: NGUYỄN THỊ HƯƠNG"
                icon={<UserRound aria-hidden="true" />}
                value={name}
                error={fieldErrors.name}
                onChange={(event) => {
                  setName(event.target.value);
                  if (fieldErrors.name) setFieldErrors((current) => ({ ...current, name: undefined }));
                }}
              />
              <TextField
                label="Số điện thoại"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="Nhập số điện thoại"
                hint="Không bắt buộc; dùng khi xuất file PDF."
                icon={<Phone aria-hidden="true" />}
                value={phone}
                error={fieldErrors.phone}
                onChange={(event) => {
                  setPhone(event.target.value);
                  if (fieldErrors.phone) setFieldErrors((current) => ({ ...current, phone: undefined }));
                }}
              />
              <TextField
                label="Ngày sinh dương lịch"
                type="date"
                required
                icon={<CalendarDays aria-hidden="true" />}
                value={birthDate}
                error={fieldErrors.birthDate}
                onChange={(event) => {
                  setBirthDate(event.target.value);
                  if (fieldErrors.birthDate) setFieldErrors((current) => ({ ...current, birthDate: undefined }));
                }}
              />
            </div>
            <div className="lookup-submit-wrap">
              <Button variant="primary" type="submit" className="lookup-submit" disabled={loading}>
                {loading ? <Loader2 className="spin" aria-hidden="true" /> : <Search aria-hidden="true" />}
                {loading ? "Đang lập bản đồ…" : "Tra cứu ngay"}
              </Button>
              <p className="lookup-card__privacy">
                <ShieldCheck aria-hidden="true" /> Miễn phí xem 0–29 tuổi · File PDF đầy đủ 0–89 tuổi xuất bằng mã
              </p>
            </div>
            {error ? (
              <Callout icon={AlertTriangle} tone="warning" role="alert" title="Không lập được bản đồ">
                {error}
              </Callout>
            ) : null}
          </form>
        </div>

        <div ref={resultRef} className="lookup-result-area">
          {map ? (
            <section className="life-map-result" aria-label={`Bản đồ cuộc đời của ${map.displayName}`}>
              <ExpertContactBar title="Liên hệ để được cấp mã xuất file Bản đồ cuộc đời" altFirst />
              <header className="life-map-sheet__head">
                <p>
                  <span>Họ tên:</span> <strong>{map.displayName.toLocaleUpperCase("vi")}</strong>
                </p>
                <p>
                  <span>Ngày sinh:</span> <strong>{map.birthDateLabel}</strong>
                </p>
              </header>
              <div className="life-map-sheet">
                <h2 className="life-map-sheet__title">Bản đồ cuộc đời</h2>
                <p className="life-map-sheet__names">
                  Tâm linh: <b>{map.nameParts.spiritual}</b> · Tinh thần: <b>{map.nameParts.mental || "không có tên lót (0)"}</b> · Thể chất: <b>{map.nameParts.physical}</b>
                </p>
                {LIFE_MAP_BLOCKS.map(([from, to]) => {
                  const open = from < preview.previewAges;
                  return (
                    <LifeMapBlock
                      key={from}
                      ages={[from, to]}
                      years={open ? map.years.filter((year) => year.age >= from && year.age <= to) : []}
                      birthYear={map.birthYear}
                      currentYear={currentYear}
                      locked={
                        open ? undefined : (
                          <>
                            <strong>
                              {from}–{to} tuổi ({map.birthYear + from}–{map.birthYear + to}) có trong file PDF
                            </strong>
                            {nowAge >= from && nowAge <= to ? <span>Năm nay {currentYear} bạn {nowAge} tuổi — nằm trong khối này.</span> : null}
                            {exportButton}
                          </>
                        )
                      }
                    />
                  );
                })}
              </div>
              <div className="life-map-cta">
                <div>
                  <strong>Nhận file PDF A4 Bản đồ cuộc đời đầy đủ 0–89 tuổi</strong>
                  <span>Nhập mã xuất file SGEN cấp (bắt đầu bằng BDCD). Hồ sơ vừa tra cứu được giữ lại, không phải nhập lại.</span>
                </div>
                {exportButton}
              </div>
            </section>
          ) : (
            <section className="life-map-guide" aria-label="Các dòng trong Bản đồ cuộc đời">
              <h3>Bản đồ cuộc đời gồm 10 dòng cho mỗi năm tuổi</h3>
              <ol>
                {ROW_GUIDE.map(([title, text]) => (
                  <li key={title}>
                    <strong>{title}</strong>
                    <span>{text}</span>
                  </li>
                ))}
              </ol>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
