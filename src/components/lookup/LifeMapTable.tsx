import { Lock } from "lucide-react";
import type { ReactNode } from "react";
import { LIFE_MAP_ROWS, lifeMapCell, type LifeMapRowKey, type LifeMapYear } from "../../../shared/life-map";
import "../../styles/life-map.css";

const GOLD_ROWS = new Set<LifeMapRowKey>(["essence", "personalYear", "year"]);

function rowClass(key: LifeMapRowKey) {
  if (key === "master") return "is-master";
  if (GOLD_ROWS.has(key)) return "is-gold";
  return "is-blue";
}

/** Ghi chú khi rê chuột vào ô chuyển đổi: chữ cái đang chi phối năm đó. */
function transitTitle(year: LifeMapYear, key: LifeMapRowKey) {
  if (key !== "spiritual" && key !== "mental" && key !== "physical") return undefined;
  const cell = year[key];
  return cell.letter ? `Chữ ${cell.letter} = ${cell.value}` : "Không có tên lót";
}

/**
 * Một khối 30 năm của Bản đồ cuộc đời, cùng bố cục và màu với trang mẫu (ô xanh, vàng, hàng Vua/Nợ nghiệp hồng, cột năm
 * nay tô đỏ). `years` rỗng = khối bị khoá: vẫn hiện tuổi và năm, các ô số là "—", phủ lời mời xuất file đầy đủ.
 */
export function LifeMapBlock({ ages, years, birthYear, currentYear, locked }: { ages: [number, number]; years: LifeMapYear[]; birthYear: number; currentYear: number; locked?: ReactNode }) {
  const span = Array.from({ length: ages[1] - ages[0] + 1 }, (_, index) => ages[0] + index);
  const byAge = new Map(years.map((year) => [year.age, year]));
  return (
    <div className={`life-map-block ${locked ? "is-locked" : ""}`}>
      <div className="life-map-scroll" tabIndex={0} role="region" aria-label={`Bản đồ cuộc đời từ ${ages[0]} đến ${ages[1]} tuổi`}>
        <table className="life-map-table">
          <thead>
            <tr>
              <th scope="row" className="life-map-label">Tuổi</th>
              {span.map((age) => (
                <th scope="col" key={age} className={birthYear + age === currentYear ? "is-now" : undefined}>
                  {age}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {LIFE_MAP_ROWS.map((row) => (
              <tr key={row.key} className={`${rowClass(row.key)} life-map-row--${row.key}`}>
                <th scope="row" className="life-map-label">
                  {row.label.split("\n").map((line) => (
                    <span key={line}>{line}</span>
                  ))}
                </th>
                {span.map((age) => {
                  const year = byAge.get(age);
                  const now = birthYear + age === currentYear && row.key !== "year";
                  const value = row.key === "year" ? String(birthYear + age) : year ? lifeMapCell(year, row.key) : "—";
                  return (
                    <td key={age} className={now ? "is-now" : undefined} title={year ? transitTitle(year, row.key) : undefined}>
                      {value}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {locked ? (
        <div className="life-map-lock">
          <Lock aria-hidden="true" />
          {locked}
        </div>
      ) : null}
    </div>
  );
}
