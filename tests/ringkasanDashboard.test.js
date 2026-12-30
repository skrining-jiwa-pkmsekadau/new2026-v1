import { expect, it } from "vitest";
import { rentangPeriode, persen, terakhirPerOrang, dalamPeriode } from "@/utils/ringkasanDashboard";

it("menghitung awal minggu, bulan, dan tahun termasuk minggu lintas tahun", () => {
  const hari = new Date(2026, 0, 4);
  expect(rentangPeriode("minggu", hari)).toEqual({ dari: "2025-12-29", sampai: "2026-01-04" });
  expect(rentangPeriode("bulan", hari).dari).toBe("2026-01-01");
  expect(rentangPeriode("tahun", new Date(2026, 11, 30)).dari).toBe("2026-01-01");
  expect(rentangPeriode("semua")).toEqual({ dari: "", sampai: "" });
});

it("mempertahankan baris tanpa NIK dan hasil pertama bila tanggal sama", () => {
  const data = ["A", " A ", "", null].map((nik, id) => ({ id, nik, tanggal_skrining: "2026-01-04T10:00:00" }));
  const periode = dalamPeriode(data, "2026-01-04", "2026-01-04");
  expect(terakhirPerOrang(periode).map(d => d.id)).toEqual([0, 2, 3]);
  expect(dalamPeriode(data, "2026-01-05", "")).toHaveLength(0);
});

it("menampilkan persentase kecil dan menangani data kosong", () => {
  expect(persen(4, 816)).toBe("0,5%");
  expect(persen(1, 5000)).toBe("<0,1%");
  expect(persen(0, 0)).toBe("0%");
});
