/// <reference types="cypress" />

// ============================================================================
// FS-003 — Pemulihan Kata Sandi dengan Persetujuan Developer (RQ-003)
// Menguji halaman /lupa-sandi, penolakan username tidak terdaftar di server,
// serta proteksi halaman /atur-sandi saat dibuka tanpa token sah.
// ============================================================================

describe("FS-003 — Pemulihan Kata Sandi (RQ-003)", () => {
  beforeEach(() => {
    cy.viewport(1440, 900);
    cy.clearCookies();
  });

  it("1. [TC-E2E-FS03-01] Halaman /lupa-sandi terbuka dengan form permintaan reset sandi", () => {
    cy.visit("/lupa-sandi");
    cy.url().should("include", "/lupa-sandi");
    cy.get('input[name="username"]').should("be.visible");
    cy.contains('button[type="submit"]', "Kirim permintaan").should("be.visible");
    cy.screenshot("TC-E2E-FS03-01-halaman-lupa-sandi", { capture: "viewport" });
  });

  it("2. [TC-E2E-FS03-02] Validasi negatif: username tidak terdaftar ditolak langsung oleh server", () => {
    cy.visit("/lupa-sandi");
    cy.contains('button[type="submit"]', "Kirim permintaan").should("be.visible");
    cy.isiKolom('input[name="username"]', "akun_tidak_terdaftar_999");
    cy.contains('button[type="submit"]', "Kirim permintaan").click();

    cy.contains("Nama pengguna tidak ditemukan.", { timeout: 15000 }).should("be.visible");
    cy.url().should("include", "/lupa-sandi");
    cy.screenshot("TC-E2E-FS03-02-lupa-sandi-tidak-ditemukan", { capture: "viewport" });
  });

  it("3. [TC-E2E-FS03-03] Proteksi token: akses /atur-sandi tanpa token menampilkan peringatan tautan tidak lengkap", () => {
    cy.visit("/atur-sandi");
    cy.contains("Penggantian sandi").should("be.visible");
    cy.contains("Tautan tidak lengkap.").should("be.visible");
    cy.contains('a[href="/lupa-sandi"]', "ajukan lupa sandi kembali").should("be.visible");
    cy.screenshot("TC-E2E-FS03-03-atur-sandi-tanpa-token", { capture: "viewport" });
  });
});
