/// <reference types="cypress" />

// ============================================================================
// FS-001 — Autentikasi Masuk & Manajemen Sesi (RQ-001)
// Menguji proteksi rute, penolakan kredensial salah (negatif), login valid
// Admin menuju /dashboard (positif), dan proses keluar/logout.
// ============================================================================

describe("FS-001 — Autentikasi Masuk & Keluar (RQ-001)", () => {
  beforeEach(() => {
    cy.viewport(1440, 900);
  });

  it("1. [TC-E2E-FS01-01] Proteksi rute: akses /dashboard tanpa sesi diarahkan ke /login", () => {
    cy.clearCookies();
    cy.visit("/dashboard");
    cy.url().should("include", "/login");
    cy.get('input[name="username"]').should("be.visible");
    cy.get('input[name="password"]').should("be.visible");
    cy.screenshot("TC-E2E-FS01-01-login-guard", { capture: "viewport" });
  });

  it("2. [TC-E2E-FS01-02] Login negatif: kredensial salah menampilkan pesan galat tanpa masuk dashboard", () => {
    cy.clearCookies();
    cy.visit("/login");
    cy.contains('button[type="submit"]', "Masuk").should("be.visible");
    cy.isiKolom('input[name="username"]', "pengguna_tidak_ada");
    cy.isiKolom('input[name="password"]', "sandi_salah_999", { log: false });
    cy.get('button[type="submit"]').click();

    cy.contains("Username atau sandi salah.", { timeout: 15000 }).should("be.visible");
    cy.url().should("include", "/login");
    cy.screenshot("TC-E2E-FS01-02-login-gagal", { capture: "viewport" });
  });

  it("3. [TC-E2E-FS01-03] Login positif: kredensial Admin valid membuka halaman /dashboard", () => {
    cy.clearCookies();
    cy.env(["TEST_USERNAME", "TEST_PASSWORD"]).then(({ TEST_USERNAME, TEST_PASSWORD }) => {
      cy.visit("/login");
      cy.contains('button[type="submit"]', "Masuk").should("be.visible");
      cy.isiKolom('input[name="username"]', TEST_USERNAME);
      cy.isiKolom('input[name="password"]', TEST_PASSWORD, { log: false });
      cy.get('button[type="submit"]').click();

      cy.url({ timeout: 20000 }).should("include", "/dashboard");
      cy.contains("Selamat bekerja", { timeout: 20000 }).should("be.visible");
      cy.contains("Mesin tersedia").should("be.visible");
      cy.screenshot("TC-E2E-FS01-03-dashboard-admin", { capture: "viewport" });
    });
  });

  it("4. [TC-E2E-FS01-04] Logout: klik Keluar pada menu profil mengakhiri sesi kembali ke /login", () => {
    cy.loginJoyOps();
    cy.visit("/dashboard");
    cy.contains("Selamat bekerja").should("be.visible");

    cy.tungguHidrasiTombol('button[aria-haspopup="menu"]', true);
    cy.get('button[aria-haspopup="menu"]').click();
    cy.get('[role="menu"]').should("be.visible");
    cy.contains('[role="menuitem"]', "Keluar").click();

    cy.url({ timeout: 20000 }).should("include", "/login");
    cy.get('input[name="username"]').should("be.visible");
    cy.screenshot("TC-E2E-FS01-04-logout-sukses", { capture: "viewport" });
  });
});
