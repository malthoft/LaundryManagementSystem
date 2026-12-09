/// <reference types="cypress" />

// ============================================================================
// FS-002 — Pendaftaran Akun Admin dengan Persetujuan Developer (RQ-002)
// Menguji tampilan formulir pendaftaran Admin pada /register serta validasi
// negatif (sandi < 6 karakter dan konfirmasi ulangi sandi tidak cocok).
// ============================================================================

describe("FS-002 — Pendaftaran Akun Admin (RQ-002)", () => {
  beforeEach(() => {
    cy.viewport(1440, 900);
    cy.clearCookies();
  });

  it("1. [TC-E2E-FS02-01] Halaman /register terbuka dengan seluruh kolom pendaftaran wajib", () => {
    cy.visit("/register");
    cy.url().should("include", "/register");
    cy.get('input[name="nama"]').should("be.visible");
    cy.get('input[name="username"]').should("be.visible");
    cy.get('input[name="sandi"]').should("be.visible");
    cy.get('input[name="ulangi"]').should("be.visible");
    cy.contains('button[type="submit"]', "Kirim pendaftaran").should("be.visible");
    cy.screenshot("TC-E2E-FS02-01-halaman-register", { capture: "viewport" });
  });

  it("2. [TC-E2E-FS02-02] Validasi negatif: sandi < 6 karakter dan ulangi sandi tidak cocok ditolak server", () => {
    cy.visit("/register");
    cy.get('input[name="nama"]').type("Calon Admin Uji");
    cy.get('input[name="username"]').type("adminuji_e2e");
    cy.get('input[name="sandi"]').type("12345", { log: false });
    cy.get('input[name="ulangi"]').type("54321", { log: false });
    cy.contains('button[type="submit"]', "Kirim pendaftaran").click();

    cy.contains("Ada isian yang belum benar.").should("be.visible");
    cy.contains("Sandi minimal 6 karakter").should("be.visible");
    cy.contains("Ulangan sandi tidak sama").should("be.visible");
    cy.url().should("include", "/register");
    cy.screenshot("TC-E2E-FS02-02-register-validasi-gagal", { capture: "viewport" });
  });
});
