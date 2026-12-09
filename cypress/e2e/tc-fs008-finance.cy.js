/// <reference types="cypress" />

// ============================================================================
// FS-008 — Penambahan Order dan Pembukuan Arus Kas (RQ-008)
// Menguji tampilan ringkasan buku kas (Pemasukan, Pengeluaran, Netto),
// validasi negatif nominal Rp 499 (< Rp 500), serta pencatatan transaksi
// manual dan penghapusan kembali (clean state).
// ============================================================================

describe("FS-008 — Pembukuan Arus Kas & Keuangan (RQ-008)", () => {
  const KET_TRANSAKSI_UJI = "E2E Deterjen Uji Cypress";

  beforeEach(() => {
    cy.viewport(1440, 900);
    cy.loginJoyOps();
    cy.visit("/finance");
  });

  it("1. [TC-E2E-FS08-01] Halaman /finance memuat ringkasan Pemasukan, Pengeluaran, Netto, dan tombol Ekspor PDF", () => {
    cy.contains("h1", "Keuangan").should("be.visible");
    cy.contains("Pemasukan").should("be.visible");
    cy.contains("Pengeluaran").should("be.visible");
    cy.contains("Netto").should("be.visible");
    cy.contains("a", "Ekspor PDF").should("be.visible");
    cy.screenshot("TC-E2E-FS08-01-halaman-keuangan", { capture: "viewport" });
  });

  it("2. [TC-E2E-FS08-02] Validasi negatif BVA: nominal transaksi Rp 499 (< Rp 500) ditolak server", () => {
    cy.bukaModal("Catat transaksi");
    cy.get("dialog[open]").within(() => {
      cy.get('select[name="tipe"]').select("Pengeluaran");
      cy.get('input[name="jumlah"]').clear().type("499");
      cy.get('select[name="metode"]').select("Cash");
      cy.get('textarea[name="deskripsi"]').clear().type("Uji Nominal Invalid");
      cy.contains('button[type="submit"]', "Catat transaksi").click();
      cy.contains("Jumlah minimal Rp 500").should("be.visible");
    });
    cy.screenshot("TC-E2E-FS08-02-kas-nominal-ditolak", { capture: "viewport" });
  });

  it("3. [TC-E2E-FS08-03] CRUD E2E transaksi kas: catat pengeluaran uji, verifikasi tampil, lalu hapus kembali", () => {
    // 1) Catat transaksi pengeluaran manual
    cy.bukaModal("Catat transaksi");
    cy.get("dialog[open]").within(() => {
      cy.get('select[name="tipe"]').select("Pengeluaran");
      cy.get('input[name="jumlah"]').clear().type("25000");
      cy.get('select[name="metode"]').select("Cash");
      cy.get('textarea[name="deskripsi"]').clear().type(KET_TRANSAKSI_UJI);
      cy.contains('button[type="submit"]', "Catat transaksi").click();
    });

    // 2) Verifikasi modal tertutup & transaksi muncul di tabel Catatan kas
    cy.get("dialog[open]", { timeout: 15000 }).should("not.exist");
    cy.contains("tr", KET_TRANSAKSI_UJI, { timeout: 15000 })
      .scrollIntoView()
      .should("be.visible")
      .and("contain.text", "Pengeluaran")
      .and("contain.text", "25.000");
    cy.screenshot("TC-E2E-FS08-03-kas-transaksi-tercatat", { capture: "viewport" });

    // 3) Bersihkan kembali catatan uji agar pembukuan toko tetap akurat
    cy.contains("tr", KET_TRANSAKSI_UJI).first().within(() => {
      cy.contains("button", "Hapus").click();
    });
    cy.get("dialog[open]").should("be.visible").within(() => {
      cy.contains('button[type="submit"]', "Hapus catatan").click();
    });
    cy.contains("tr", KET_TRANSAKSI_UJI, { timeout: 15000 }).should("not.exist");
  });
});
