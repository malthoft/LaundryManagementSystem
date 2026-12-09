/// <reference types="cypress" />

// ============================================================================
// FS-005 — Pembuatan Order Kasir Baru & Validasi Batas (RQ-005)
// Menguji pembukaan modal order kasir, validasi negatif batas kapasitas BR-18,
// serta pembuatan order lengkap sampai verifikasi kwitansi lalu dibersihkan
// via pembatalan Admin agar status mesin & buku kas kembali bersih.
// ============================================================================

describe("FS-005 — Pembuatan Order Kasir Baru (RQ-005)", () => {
  const PELANGGAN_UJI = "E2E Pelanggan FS005";

  beforeEach(() => {
    cy.viewport(1440, 900);
    cy.loginJoyOps();
    cy.visit("/orders");
  });

  it("1. [TC-E2E-FS05-01] Halaman /orders membuka modal Buat order beserta pilihan mesin & layanan", () => {
    cy.contains("h1", "Order & Pembayaran").should("be.visible");
    cy.bukaModal("Buat order");
    cy.get("dialog[open]").within(() => {
      cy.get('select[name="washerId"] option').its("length").should("be.gt", 1);
      cy.get('select[name="dryerId"] option').its("length").should("be.gt", 1);
      cy.get('select[name="serviceId"] option').its("length").should("be.gt", 1);
    });
    cy.screenshot("TC-E2E-FS05-01-modal-order-baru", { capture: "viewport" });
  });

  it("2. [TC-E2E-FS05-02] Validasi negatif BR-18: qty melebihi kapasitas terkecil pasangan mesin ditolak", () => {
    cy.bukaModal("Buat order");
    cy.get("dialog[open]").within(() => {
      cy.get('select[name="washerId"]').select(1);
      cy.get('select[name="dryerId"]').select(1);
      cy.get('input[name="namaPelanggan"]').clear().type("Uji Batas BR18");
      cy.get('select[name="serviceId"]').select(1);
      // Hilangkan batas max HTML sementara agar validasi lokal BR-18 di React tereksekusi
      cy.get('input[name="qty"]').invoke("removeAttr", "max").clear().type("99");
      cy.contains('button[type="submit"]', "Simpan Order").click();
      cy.contains("Melebihi kapasitas mesin.").should("be.visible");
    });
    cy.screenshot("TC-E2E-FS05-02-order-tolak-br18", { capture: "viewport" });
  });

  it("3. [TC-E2E-FS05-03] Buat order kasir valid sampai modal verifikasi kwitansi dan konfirmasi simpan", () => {
    cy.bukaModal("Buat order");
    cy.get("dialog[open]").within(() => {
      cy.get('select[name="washerId"]').select(1);
      cy.get('select[name="dryerId"]').select(1);
      cy.get('input[name="namaPelanggan"]').clear().type(PELANGGAN_UJI);
      cy.get('select[name="metodeBayar"]').select("Cash");
      cy.get('select[name="serviceId"]').select(1);
      cy.get('input[name="qty"]').clear().type("2");
      cy.get('input[name="durasiOrder"]').clear().type("45");
      cy.contains('button[type="submit"]', "Simpan Order").click();
    });

    // Verifikasi Modal Kwitansi pra-simpan tampil
    cy.contains("Verifikasi Kwitansi Order").should("be.visible");
    cy.contains(PELANGGAN_UJI).should("be.visible");
    cy.screenshot("TC-E2E-FS05-03a-verifikasi-kwitansi", { capture: "viewport" });

    // Konfirmasi simpan order
    cy.contains('button[type="submit"]', "Konfirmasi & Buat Order").click();

    // Verifikasi popup sukses, modal tertutup, & order masuk ke tabel
    cy.contains("Order Berhasil Dibuat!", { timeout: 20000 }).should("be.visible");
    cy.get("dialog[open]", { timeout: 15000 }).should("not.exist");
    cy.contains("td", PELANGGAN_UJI, { timeout: 20000 }).scrollIntoView().should("be.visible");
    cy.screenshot("TC-E2E-FS05-03b-order-berhasil-dibuat", { capture: "viewport" });

    // Clean state: batalkan order uji agar mesin & catatan pemasukan kembali bersih
    cy.contains("tr", PELANGGAN_UJI).first().within(() => {
      cy.contains("button", "Batalkan").click();
    });
    cy.get("dialog[open]").should("be.visible").within(() => {
      cy.contains('button[type="submit"]', "Batalkan order").click();
    });
    cy.contains("tr", PELANGGAN_UJI).first().should("contain.text", "Dibatalkan");
  });
});
