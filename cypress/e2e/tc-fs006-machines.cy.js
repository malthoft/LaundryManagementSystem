/// <reference types="cypress" />

// ============================================================================
// FS-006 — Status dan Kapasitas Unit Mesin (RQ-006)
// Menguji tampilan inventaris mesin cuci (WM) & pengering (DM), validasi
// negatif format kode mesin salah, serta CRUD + ubah status ke Perawatan
// lalu hapus kembali (clean state).
// ============================================================================

describe("FS-006 — Status dan Kapasitas Unit Mesin (RQ-006)", () => {
  const KODE_MESIN_UJI = "WM-99";

  beforeEach(() => {
    cy.viewport(1440, 900);
    cy.loginJoyOps();
    cy.visit("/machines");
  });

  it("1. [TC-E2E-FS06-01] Halaman /machines menampilkan ringkasan dan kelompok Mesin cuci & Mesin pengering", () => {
    cy.contains("h1", "Mesin").should("be.visible");
    cy.contains("Mesin cuci").should("be.visible");
    cy.contains("Mesin pengering").should("be.visible");
    cy.screenshot("TC-E2E-FS06-01-daftar-mesin", { capture: "viewport" });
  });

  it("2. [TC-E2E-FS06-02] Validasi negatif: format kode mesin salah (XX123) ditolak oleh server", () => {
    cy.bukaModal("Tambah mesin");
    cy.get("dialog[open]").within(() => {
      cy.get('input[name="kode"]').clear().type("XX123");
      cy.get('input[name="tipe"]').clear().type("Mesin Uji Invalid");
      cy.get('input[name="kapasitasKg"]').clear().type("10");
      cy.get('input[name="kapasitasPcs"]').clear().type("20");
      cy.contains('button[type="submit"]', "Tambah mesin").click();
      cy.contains("WM-01 atau DM-01").should("be.visible");
    });
    cy.screenshot("TC-E2E-FS06-02-mesin-kode-ditolak", { capture: "viewport" });
  });

  it("3. [TC-E2E-FS06-03] CRUD & status mesin: tambah WM-99, ubah status ke Perawatan, lalu hapus kembali", () => {
    // 1) Tambah mesin uji WM-99
    cy.bukaModal("Tambah mesin");
    cy.get("dialog[open]").within(() => {
      cy.get('input[name="kode"]').clear().type(KODE_MESIN_UJI);
      cy.get('input[name="tipe"]').clear().type("Washer Uji Cypress 12 kg");
      cy.get('input[name="kapasitasKg"]').clear().type("12");
      cy.get('input[name="kapasitasPcs"]').clear().type("25");
      cy.get('select[name="status"]').select("Tersedia");
      cy.contains('button[type="submit"]', "Tambah mesin").click();
    });

    // 2) Verifikasi modal tertutup & kartu WM-99 tampil dengan status Tersedia
    cy.get("dialog[open]", { timeout: 15000 }).should("not.exist");
    cy.contains("li", KODE_MESIN_UJI, { timeout: 15000 })
      .scrollIntoView()
      .should("be.visible")
      .and("contain.text", "Tersedia");

    // 3) Ubah status WM-99 ke Perawatan (Maintenance) dan tunggu tombol berubah jadi "Tandai tersedia"
    cy.contains("li", KODE_MESIN_UJI).within(() => {
      cy.contains("button", "Perawatan").click();
    });
    cy.contains("li", KODE_MESIN_UJI, { timeout: 15000 })
      .should("contain.text", "Tandai tersedia")
      .and("contain.text", "Perawatan")
      .scrollIntoView({ offset: { top: -120, left: 0 } });
    cy.screenshot("TC-E2E-FS06-03-mesin-status-perawatan", { capture: "viewport" });

    // 4) Bersihkan kembali mesin uji WM-99 agar inventaris tetap bersih
    cy.contains("li", KODE_MESIN_UJI).within(() => {
      cy.contains("button", "Hapus").click();
    });
    cy.get("dialog[open]").should("be.visible").within(() => {
      cy.contains('button[type="submit"]', "Hapus mesin").click();
    });
    cy.contains("li", KODE_MESIN_UJI, { timeout: 15000 }).should("not.exist");
  });
});
