/// <reference types="cypress" />

// ============================================================================
// FS-007 — Pemantauan Timer dan Penyelesaian Order (RQ-007)
// Menguji alur mandiri: membuat order berjalan baru, memverifikasi timer
// hitung mundur aktif pada #papan-timer, lalu menekan Tandai selesai agar
// order tuntas dan mesin kembali Tersedia.
// ============================================================================

describe("FS-007 — Pemantauan Timer & Penyelesaian Order (RQ-007)", () => {
  const PELANGGAN_TIMER = "E2E Pelanggan Timer FS007";

  beforeEach(() => {
    cy.viewport(1440, 900);
    cy.loginJoyOps();
    cy.visit("/orders");
  });

  it("1. [TC-E2E-FS07-01] Papan timer menampilkan hitung mundur aktif untuk order yang sedang berjalan", () => {
    // Siapkan order berjalan secara mandiri (test isolation)
    cy.bukaModal("Buat order");
    cy.get("dialog[open]").within(() => {
      cy.get('select[name="washerId"]').select(1);
      cy.get('select[name="dryerId"]').select(1);
      cy.get('input[name="namaPelanggan"]').clear().type(PELANGGAN_TIMER);
      cy.get('select[name="metodeBayar"]').select("Cash");
      cy.get('select[name="serviceId"]').select(1);
      cy.get('input[name="qty"]').clear().type("1");
      cy.get('input[name="durasiOrder"]').clear().type("30");
      cy.contains('button[type="submit"]', "Simpan Order").click();
    });
    cy.contains('button[type="submit"]', "Konfirmasi & Buat Order").click();
    cy.contains("Order Berhasil Dibuat!", { timeout: 20000 }).should("be.visible");

    // Verifikasi modal tertutup & muncul di Papan Timer beserta format hitung mundur MM:SS
    cy.get("dialog[open]", { timeout: 15000 }).should("not.exist");
    cy.get("#papan-timer")
      .scrollIntoView()
      .contains("li", PELANGGAN_TIMER, { timeout: 20000 })
      .should("be.visible")
      .invoke("text")
      .should("match", /\d{2}:\d{2}/);
    cy.screenshot("TC-E2E-FS07-01-papan-timer-aktif", { capture: "viewport" });

    // 2) Selesaikan order langsung dari Papan Timer
    cy.get("#papan-timer")
      .contains("li", PELANGGAN_TIMER)
      .within(() => {
        cy.contains("button", "Tandai selesai").click();
      });

    // Verifikasi kartu keluar dari Papan Timer dan status di tabel berubah menjadi Selesai
    cy.get("#papan-timer").contains("li", PELANGGAN_TIMER, { timeout: 20000 }).should("not.exist");
    cy.contains("tr", PELANGGAN_TIMER, { timeout: 20000 })
      .first()
      .scrollIntoView()
      .should("contain.text", "Selesai");
    cy.screenshot("TC-E2E-FS07-02-order-selesai-mesin-bebas", { capture: "viewport" });
  });
});
