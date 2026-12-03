import type { AddressInfo } from "node:net";
import type { Server } from "node:http";
import express from "express";
import { afterEach, describe, expect, it } from "vitest";
import { errorHandler } from "../middleware/errors";
import { publicLookupRouter } from "../routes/public/lookups";

let server: Server | undefined;

afterEach(async () => {
  await new Promise<void>((resolve) => (server ? server.close(() => resolve()) : resolve()));
  server = undefined;
});

async function post(body: unknown) {
  const app = express();
  app.use(express.json());
  app.use("/api/lookups", publicLookupRouter);
  app.use(errorHandler);
  server = app.listen(0);
  await new Promise<void>((resolve) => server!.once("listening", () => resolve()));
  const { port } = server.address() as AddressInfo;
  return fetch(`http://127.0.0.1:${port}/api/lookups/ban-do-cuoc-doi`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("POST /api/lookups/ban-do-cuoc-doi", () => {
  // Route chung `/:type` cùng router: đăng ký sai thứ tự thì đường dẫn này trả 404 "Loại tra cứu không tồn tại".
  it("không bị route `/:type` nuốt; web chỉ nhận 30 năm đầu (0–29 tuổi)", async () => {
    const response = await post({ name: "Nguyễn Thị Hương", birthDate: "1978-06-15" });
    expect(response.status).toBe(200);
    const body = (await response.json()) as { previewAges: number; totalAges: number; map: { years: { age: number; year: number }[] } };
    expect(body.previewAges).toBe(30);
    expect(body.totalAges).toBe(90);
    expect(body.map.years).toHaveLength(30);
    expect(body.map.years[0]).toMatchObject({ age: 0, year: 1978 });
  });

  it("họ tên một chữ báo lỗi ở ô họ tên", async () => {
    const response = await post({ name: "Hương", birthDate: "1978-06-15" });
    expect(response.status).toBe(422);
    expect(JSON.stringify(await response.json())).toContain("name");
  });
});
