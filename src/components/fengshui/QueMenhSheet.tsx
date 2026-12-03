import { useMemo } from "react";
import "../../styles/que-menh.css";
import { THAN_SAT_KEYS, THAN_SAT_LABELS, buildQueMenh, isValidQueMenhInput, type QueMenhChart } from "../../../shared/sim/que-menh";

type SheetLine = QueMenhChart["sheet"]["primary"]["lines"][number];
type ChangedLine = QueMenhChart["sheet"]["changed"]["lines"][number];

/** Viết tắt vòng Trường Sinh như lá số mẫu simkinhdich (T.Sinh, M.Dục, Q.Đới, L.Quan, Đ.Vượng). */
const STAGE_SHORT: Record<string, string> = {
  "Trường Sinh": "T.Sinh",
  "Mộc Dục": "M.Dục",
  "Quan Đới": "Q.Đới",
  "Lâm Quan": "L.Quan",
  "Đế Vượng": "Đ.Vượng",
};
const stage = (value: string) => STAGE_SHORT[value] ?? value;
const dash = (value: string | undefined) => value || "-";

function HaoMark({ isYang, moving }: { isYang: boolean; moving: boolean }) {
  return (
    <span className={`qm-mark ${isYang ? "is-yang" : "is-yin"}${moving ? " is-moving" : ""}`} aria-label={isYang ? "dương" : "âm"}>
      <i />
      <i />
    </span>
  );
}

function HexFigure({ name, familyLabel, lines, movingLine }: { name: string; familyLabel: string; lines: Array<{ position: number; isYang: boolean }>; movingLine: number }) {
  return (
    <figure className="qm-hex">
      <figcaption className="qm-hex__name">{name}</figcaption>
      <div className="qm-hex__bars" role="img" aria-label={`Quẻ ${name}, hào ${movingLine} động`}>
        {[...lines].reverse().map((line) => (
          <span key={line.position} className={`qm-bar ${line.isYang ? "is-yang" : "is-yin"}${line.position === movingLine ? " is-moving" : ""}`}>
            <i />
            <i />
          </span>
        ))}
      </div>
      <div className="qm-hex__family">{familyLabel}</div>
    </figure>
  );
}

function ThanSatTable({ marks, movingLine }: { marks: QueMenhChart["thanSat"]["primary"]; movingLine: number }) {
  return (
    <table className="qm-table qm-table--than-sat">
      <thead>
        <tr>{THAN_SAT_KEYS.map((key) => <th key={key} title={THAN_SAT_LABELS[key].full}>{THAN_SAT_LABELS[key].short}</th>)}</tr>
      </thead>
      <tbody>
        {marks.map((row, index) => ({ row, position: index + 1 })).reverse().map(({ row, position }) => (
          <tr key={position} className={position === movingLine ? "is-moving" : undefined}>
            {THAN_SAT_KEYS.map((key) => <td key={key}>{row[key] ? position : "-"}</td>)}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function PrimaryColumn({ chart }: { chart: QueMenhChart }) {
  const rows: SheetLine[] = [...chart.sheet.primary.lines].reverse();
  return (
    <div className="qm-col">
      <h4 className="qm-col__title"><small>Quẻ chủ · {chart.primary.name}</small>{chart.primary.trieu}</h4>
      <table className="qm-table">
        <thead>
          <tr><th>Hào</th><th>T/Ư</th><th>Lục Thân</th><th>Can Chi</th><th title="Phục thần">P.Thần</th><th title="Tuần không">T.K</th></tr>
        </thead>
        <tbody>
          {rows.map((line) => (
            <tr key={line.position} className={line.isMoving ? "is-moving" : undefined}>
              <td><HaoMark isYang={line.isYang} moving={line.isMoving} /></td>
              <td>{line.theUng}</td>
              <td className="is-strong">{line.lucThan}</td>
              <td>{line.chi}-{line.element}</td>
              <td>{dash(line.phucThan)}</td>
              <td>{dash(line.tuanKhong)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <table className="qm-table">
        <thead>
          <tr><th>Hào</th><th title="Vượng suy">V-S</th><th title="Quái thân">Q.Thần</th><th title="Trường sinh theo ngày">T.S-Ngày</th><th title="Trường sinh theo tháng">T.S-Tháng</th></tr>
        </thead>
        <tbody>
          {rows.map((line) => (
            <tr key={line.position} className={line.isMoving ? "is-moving" : undefined}>
              <td>{line.can} {line.chi}</td>
              <td>{line.vuongTuong}</td>
              <td>{chart.quaiThanLines.includes(line.position) ? "QT" : "-"}</td>
              <td>{stage(line.tsNgay)}</td>
              <td>{stage(line.tsThang)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <ThanSatTable marks={chart.thanSat.primary} movingLine={chart.movingLine} />
    </div>
  );
}

function ChangedColumn({ chart }: { chart: QueMenhChart }) {
  const rows: ChangedLine[] = [...chart.sheet.changed.lines].reverse();
  return (
    <div className="qm-col">
      <h4 className="qm-col__title"><small>Quẻ biến · {chart.changed.name}</small>{chart.changed.trieu}</h4>
      <table className="qm-table">
        <thead>
          <tr><th>Lục Thân</th><th>Can Chi</th><th>Lục Thú</th><th title="Tuần không">T.K</th><th>Hào</th></tr>
        </thead>
        <tbody>
          {rows.map((line) => (
            <tr key={line.position} className={line.isTransformed ? "is-moving" : undefined}>
              <td>{line.lucThan}</td>
              <td>{line.chi}-{line.element}</td>
              <td>{line.lucThu}</td>
              <td>{dash(line.tuanKhong)}</td>
              <td><HaoMark isYang={line.isYang} moving={line.isTransformed} /></td>
            </tr>
          ))}
        </tbody>
      </table>
      <table className="qm-table">
        <thead>
          <tr><th>Hào</th><th title="Vượng suy">V-S</th><th title="Trường sinh theo ngày">T.S-Ngày</th><th title="Trường sinh theo tháng">T.S-Tháng</th></tr>
        </thead>
        <tbody>
          {rows.map((line) => (
            <tr key={line.position} className={line.isTransformed ? "is-moving" : undefined}>
              <td>{line.can} {line.chi}</td>
              <td>{line.vuongTuong}</td>
              <td>{stage(line.tsNgay)}</td>
              <td>{stage(line.tsThang)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <ThanSatTable marks={chart.thanSat.changed} movingLine={chart.movingLine} />
    </div>
  );
}

/**
 * "Lá số quẻ mệnh" đặt dưới lá số Tứ trụ (khách yêu cầu 12/2026): chỉ phần "QUẺ MỆNH CUỘC ĐỜI" như khung đỏ
 * khách khoanh trên simkinhdich.com/phan-tich-bat-tu. Ngày giờ là giờ đồng hồ người dùng nhập, không hiệu chỉnh kinh độ.
 */
export function QueMenhSheet({ solarDate, time }: { solarDate: string; time: string }) {
  const chart = useMemo(() => (isValidQueMenhInput({ solarDate, time }) ? buildQueMenh({ solarDate, time }) : null), [solarDate, time]);
  if (!chart) return null;
  const { header } = chart;
  return (
    <section className="qm-section" aria-labelledby="qm-section-title">
      <h3 className="qm-section__title" id="qm-section-title">Lá số quẻ mệnh</h3>
      <div className="qm-paper">
        <div className="qm-paper__title">Quẻ mệnh cuộc đời</div>
        <dl className="qm-head">
          <div className="qm-head__row">
            <div><dt>Ngày sinh:</dt><dd>{header.solarDateTime}</dd></div>
            <div><dt>Theo Âm Lịch:</dt><dd>{header.lunarDateTime}</dd></div>
          </div>
          <div className="qm-head__row">
            <div className="is-wide"><dt>Can Chi:</dt><dd>{header.canChi}</dd></div>
          </div>
          <div className="qm-head__row">
            <div><dt>Tiết khí:</dt><dd><b>{header.solarTerm}</b></dd></div>
            <div><dt>Nhật thần:</dt><dd><b>{header.nhatThan}</b></dd></div>
            <div><dt>Nguyệt lệnh:</dt><dd><b>{header.nguyetLenh}</b></dd></div>
          </div>
        </dl>
        <div className="qm-hexes">
          <HexFigure name={chart.primary.name} familyLabel={chart.primary.familyLabel} lines={chart.sheet.primary.lines} movingLine={chart.movingLine} />
          <div className="qm-hexes__center">{chart.phanNgam ? <b>Phản<br />ngâm</b> : null}</div>
          <HexFigure name={chart.changed.name} familyLabel={chart.changed.familyLabel} lines={chart.sheet.changed.lines} movingLine={chart.movingLine} />
        </div>
        <div className="qm-cols">
          <PrimaryColumn chart={chart} />
          <ChangedColumn chart={chart} />
        </div>
      </div>
    </section>
  );
}
