// ============================================================================
// Cypress Custom Commands — JoyOps Automated Testing (Modul 5)
// Perintah reusable untuk autentikasi (Cypress 16 cy.env), sinkronisasi
// hidrasi Next.js/React 19, dan pengisian form yang tahan re-render SSR.
// ============================================================================

/**
 * Menunggu hingga React 19 selesai menghidrasi elemen interaktif (ditandai
 * menempelnya fiber/props React pada node DOM) agar klik tidak jatuh pada
 * HTML SSR mentah sebelum event handler terpasang.
 */
Cypress.Commands.add("tungguHidrasiTombol", (teksAtauSelector, pakaiSelector = false) => {
  const query = pakaiSelector
    ? cy.get(teksAtauSelector, { timeout: 15000 }).first()
    : cy.contains("button", teksAtauSelector, { timeout: 15000 }).first();

  query.should("be.visible").should(($el) => {
    const keys = Object.keys($el[0] || {});
    const terhidrasi = keys.some(
      (k) => k.startsWith("__reactProps$") || k.startsWith("__reactFiber$")
    );
    expect(terhidrasi, "elemen sudah terhidrasi oleh React").to.equal(true);
  });
});

/**
 * Membuka modal <dialog> secara deterministik setelah tombol pemicu selesai
 * terhidrasi oleh React.
 */
Cypress.Commands.add("bukaModal", (labelTombol) => {
  cy.tungguHidrasiTombol(labelTombol, false);
  cy.contains("button", labelTombol).first().click();
  cy.get("dialog[open]", { timeout: 15000 }).should("be.visible");
});

/**
 * Mengetik ke kolom input dengan memisahkan query agar tahan terhadap
 * re-render hidrasi SSR Next.js (mencegah error element-has-detached-from-dom).
 */
Cypress.Commands.add("isiKolom", (selector, nilai, opsi = {}) => {
  cy.get(selector).should("be.visible").and("not.be.disabled");
  cy.get(selector).clear();
  cy.get(selector).type(nilai, opsi);
  if (opsi.log !== false) {
    cy.get(selector).should("have.value", nilai);
  } else {
    cy.get(selector).invoke("val").should("have.length", nilai.length);
  }
});

/**
 * Login ke JoyOps melalui form /login menggunakan cy.env() (standar Cypress 16)
 * dan menyimpan sesi di cy.session() agar tiap test case terisolasi.
 */
Cypress.Commands.add("loginJoyOps", (username, password) => {
  cy.env(["TEST_USERNAME", "TEST_PASSWORD"]).then(({ TEST_USERNAME, TEST_PASSWORD }) => {
    const user = username || TEST_USERNAME;
    const pass = password || TEST_PASSWORD;

    cy.session(
      [user],
      () => {
        cy.visit("/login");
        cy.tungguHidrasiTombol('button[type="submit"]', true);
        cy.isiKolom('input[name="username"]', user);
        cy.isiKolom('input[name="password"]', pass, { log: false });
        cy.get('button[type="submit"]').click();
        cy.url({ timeout: 20000 }).should("include", "/dashboard");
        cy.contains("Selamat bekerja", { timeout: 20000 }).should("be.visible");
      },
      {
        validate() {
          cy.visit("/dashboard");
          cy.url().should("include", "/dashboard");
        },
      }
    );
  });
});
