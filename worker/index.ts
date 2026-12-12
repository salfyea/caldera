// Worker terpisah dari web (bukan serverless). Kerangka kosong T-01.
// Acan mengisi polling MAGMA (T-05) dan eskalasi (T-10).
const INTERVAL_MS = 15_000;

function tick() {
  console.log("tick", new Date().toISOString());
}

const timer = setInterval(tick, INTERVAL_MS);
tick();

function berhenti() {
  clearInterval(timer);
  console.log("worker berhenti");
  process.exit(0);
}

process.on("SIGTERM", berhenti);
process.on("SIGINT", berhenti);
