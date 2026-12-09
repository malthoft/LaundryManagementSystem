// ============================================================================
// Cypress E2E Global Support File — JoyOps Automated Testing (Modul 5)
// Dimuat otomatis sebelum setiap file spec di cypress/e2e/*.cy.js
// ============================================================================
import "./commands";

// Tangani galat internal Next.js NEXT_REDIRECT & hydration warning React #418
// agar pengujian E2E tetap memverifikasi perilaku nyata antarmuka pengguna.
Cypress.on("uncaught:exception", (err) => {
  if (
    err.message &&
    (err.message.includes("NEXT_REDIRECT") ||
      err.message.includes("Minified React error #418") ||
      err.message.includes("Hydration failed"))
  ) {
    return false;
  }
  return true;
});
