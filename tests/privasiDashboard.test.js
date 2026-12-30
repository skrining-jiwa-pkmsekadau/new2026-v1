import { expect, it } from "vitest";
import { namaRingkas, nomorRingkas } from "../src/utils/privasiDashboard";

it("membatasi nama menjadi dua inisial", () => {
  expect(namaRingkas("  Rina   Sari Utami ")).toBe("R••• S•••");
  expect(namaRingkas("Dwi")).toBe("D•••");
  expect(namaRingkas(null)).toBe("Tanpa nama");
});

it("menyembunyikan nomor pendek dan hanya menampilkan empat digit terakhir nomor panjang", () => {
  expect(nomorRingkas("0000000000001234")).toBe("••••1234");
  expect(nomorRingkas("+62 810-0000-4321")).toBe("••••4321");
  expect(nomorRingkas(1234)).toBe("••••");
  expect(nomorRingkas(undefined)).toBe("—");
});
