/// <reference types="cypress" />

// ============================================================================
// FS-004 — Manajemen Katalog Layanan dan Tarif (RQ-004)
// Menguji tampilan katalog layanan & add-on, validasi negatif harga < Rp 1.000,
// serta alur tambah layanan baru dan penghapusan kembali (clean state).
// ============================================================================

describe("FS-004 — Manajemen Katalog Layanan & Tarif (RQ-004)", () => {
  const NAMA_LAYANAN_UJI = "E2E Cuci Kilat Cypress";

  beforeEach(() => {
    cy.viewport(1440, 900);
    cy.loginJoyOps();
    cy.visit("/services");
  });

  it("1. [TC-E2E-FS04-01] Halaman /services memuat tabel katalog layanan dan add-on", () => {
    cy.contains("h1", "Layanan & Add-on").should("be.visible");
    cy.contains("Tambah layanan").should("be.visible");
    cy.contains("Add-on").should("be.visible");
    cy.screenshot("TC-E2E-FS04-01-katalog-layanan", { capture: "viewport" });
  });

  it("2. [TC-E2E-FS04-02] Validasi negatif BVA: harga layanan Rp 500 (< Rp 1.000) ditolak server", () => {
    cy.bukaModal("Tambah layanan");
    cy.get("dialog[open]").within(() => {
      cy.get('input[name="nama"]').clear().type("Layanan Harga Invalid");
      cy.get('input[name="harga"]').clear().type("500");
      cy.get('select[name="satuan"]').select("kg");
      cy.contains('button[type="submit"]', "Tambah layanan").click();
      cy.contains("Harga minimal Rp 1.000").should("be.visible");
    });
    cy.screenshot("TC-E2E-FS04-02-layanan-harga-ditolak", { capture: "viewport" });
  });

  it("3. [TC-E2E-FS04-03] CRUD E2E layanan: tambah layanan uji, verifikasi tampil, lalu hapus kembali", () => {
    // 1) Tambah layanan baru
    cy.bukaModal("Tambah layanan");
    cy.get("dialog[open]").within(() => {
      cy.get('input[name="nama"]').clear().type(NAMA_LAYANAN_UJI);
      cy.get('input[name="harga"]').clear().type("15000");
      cy.get('select[name="satuan"]').select("kg");
      cy.contains('button[type="submit"]', "Tambah layanan").click();
    });

    // 2) Verifikasi modal tertutup penuh dan layanan tampil di tabel
    cy.get("dialog[open]", { timeout: 15000 }).should("not.exist");
    cy.contains("td", NAMA_LAYANAN_UJI, { timeout: 15000 }).scrollIntoView().should("be.visible");
    cy.screenshot("TC-E2E-FS04-03-layanan-ditambahkan", { capture: "viewport" });

    // 3) Bersihkan kembali data uji agar database tetap rapi
    cy.contains("tr", NAMA_LAYANAN_UJI).within(() => {
      cy.contains("button", "Hapus").click();
    });
    cy.get("dialog[open]").should("be.visible").within(() => {
      cy.contains('button[type="submit"]', "Hapus layanan").click();
    });
    cy.contains("td", NAMA_LAYANAN_UJI, { timeout: 15000 }).should("not.exist");
  });
});
