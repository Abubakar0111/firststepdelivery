// First Step Move website + equipment rental checkout with Nomod Hosted Checkout
// Runs with plain Node.js 18 or newer. No packages to install.
// Start:  node server.js   then open http://localhost:3000

const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const vm = require("vm");

// ---------- settings (read from .env file or environment) ----------
loadEnvFile(path.join(__dirname, ".env"));
const PORT = Number(process.env.PORT || 3000);
const BASE_URL = (process.env.BASE_URL || `http://localhost:${PORT}`).replace(/\/$/, "");
const NOMOD_API_KEY = (process.env.NOMOD_API_KEY || "").trim();
const NOMOD_API = "https://api.nomod.com/v1";
const MOCK = !NOMOD_API_KEY || process.env.MOCK === "1";
const PUBLIC = path.resolve(__dirname, "..");   // the website files are in the folder above
const CURRENCY = "AED";
const MAX_QTY = 10;
const MAX_DAYS = 90;
// Websites allowed to use this payment server (comma separated in ALLOWED_ORIGINS).
const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS || "https://firststepmove.com,https://www.firststepmove.com")
  .split(",").map((s) => s.trim().replace(/\/$/, "")).filter(Boolean).concat([BASE_URL]);

// ---------- prices ----------
// Prices come from public/js/rentals-data.js (the same file the website shows),
// read here on the server so nobody can change a price from the browser.
function loadProducts() {
  const sandbox = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(PUBLIC, "js", "rentals-data.js"), "utf8"), sandbox);
  const out = {};
  for (const r of sandbox.window.RENTALS) {
    const name = (r[1] === "Generic" ? "" : r[1] + " ") + r[2];
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const price = Number(r[5]);
    if (price > 0) out[slug] = { name, price };
  }
  return out;
}
let PRODUCTS = loadProducts();
fs.watchFile(path.join(PUBLIC, "js", "rentals-data.js"), () => {
  try { PRODUCTS = loadProducts(); console.log(`[prices] reloaded ${Object.keys(PRODUCTS).length} items`); }
  catch (e) { console.error("[prices] could not reload:", e.message); }
});

// Remembers which Nomod checkout belongs to which order (in memory)
// and also writes each booking to bookings.log so you have a record.
const orders = new Map(); // reference_id -> { checkoutId, amount, createdAt, items, booking }

// ---------- Nomod API calls ----------
async function nomod(method, endpoint, body) {
  const res = await fetch(NOMOD_API + endpoint, {
    method,
    headers: { "X-API-KEY": NOMOD_API_KEY, "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let data;
  try { data = JSON.parse(text); } catch { data = { raw: text }; }
  if (!res.ok) {
    const err = new Error(`Nomod ${method} ${endpoint} failed (${res.status})`);
    err.status = res.status;
    err.details = data;
    throw err;
  }
  return data;
}

const clampInt = (v, min, max) => Math.max(min, Math.min(max, parseInt(v, 10) || min));
const money = (n) => (Math.round(n * 100) / 100).toFixed(2);

async function createCheckout(cart, customer, booking) {
  const items = [];
  let total = 0;
  for (const line of cart.slice(0, 50)) {
    const p = PRODUCTS[String(line.id || "")];
    if (!p) continue;
    const qty = clampInt(line.qty, 1, MAX_QTY);
    const days = clampInt(line.days, 1, MAX_DAYS);
    const unit = p.price * days;          // price for this item for all days
    const lineTotal = unit * qty;
    total += lineTotal;
    items.push({
      item_id: String(line.id).slice(0, 60),
      name: `${p.name} (${days} day${days > 1 ? "s" : ""})`.slice(0, 120),
      quantity: qty,
      unit_amount: money(unit),
      total_amount: money(lineTotal),
      net_amount: money(lineTotal),
    });
  }
  if (!items.length) throw Object.assign(new Error("Cart is empty"), { status: 400 });

  const b = cleanBooking(booking);
  const reference_id = "FSM-" + Date.now() + "-" + crypto.randomBytes(3).toString("hex");
  const body = {
    reference_id,
    amount: money(total),
    currency: CURRENCY,
    items,
    success_url: `${BASE_URL}/success.html?ref=${reference_id}`,
    failure_url: `${BASE_URL}/failed.html?ref=${reference_id}`,
    cancelled_url: `${BASE_URL}/cancelled.html?ref=${reference_id}`,
    metadata: { source: "firststepmove-rentals", start: b.start, end: b.end, notes: b.notes },
  };
  const c = cleanCustomer(customer);
  if (c) body.customer = c;

  const record = { amount: body.amount, createdAt: Date.now(), items, booking: b, customer: c };
  if (MOCK) {
    orders.set(reference_id, { ...record, checkoutId: crypto.randomUUID(), mock: true });
    logBooking(reference_id, "created (mock)", record);
    return { mock: true, reference_id, url: `${BASE_URL}/mock-pay.html?ref=${reference_id}&amount=${body.amount}` };
  }

  const data = await nomod("POST", "/checkout", body);
  orders.set(reference_id, { ...record, checkoutId: data.id });
  logBooking(reference_id, "created", record);
  return { mock: false, reference_id, url: data.url };
}

async function checkStatus(ref) {
  const order = orders.get(ref);
  if (!order) return { found: false, message: "Order not found. The server may have restarted since checkout." };
  const summary = { items: order.items.map((i) => ({ name: i.name, quantity: i.quantity, total: i.total_amount })), booking: order.booking };
  if (order.mock) {
    return { found: true, mock: true, status: order.mockStatus || "created", amount: order.amount, currency: CURRENCY, ...summary };
  }
  const data = await nomod("GET", `/checkout/${encodeURIComponent(order.checkoutId)}`);
  const status = typeof data.status === "object" && data.status ? data.status.value || JSON.stringify(data.status) : data.status;
  if (status && order.lastStatus !== status) { order.lastStatus = status; logBooking(ref, "status: " + status, {}); }
  return { found: true, status, amount: data.amount, currency: data.currency, checkout_id: data.id, ...summary };
}

function cleanCustomer(c) {
  if (!c || typeof c !== "object") return null;
  const out = {};
  for (const k of ["first_name", "last_name", "email", "phone_number"]) {
    const v = String(c[k] || "").trim().slice(0, 100);
    if (v) out[k] = v;
  }
  return Object.keys(out).length ? out : null;
}
function cleanBooking(b) {
  b = b && typeof b === "object" ? b : {};
  const d = (x) => (/^\d{4}-\d{2}-\d{2}$/.test(String(x || "")) ? String(x) : "");
  return { start: d(b.start), end: d(b.end), notes: String(b.notes || "").slice(0, 300) };
}
function logBooking(ref, event, data) {
  const line = JSON.stringify({ time: new Date().toISOString(), ref, event, ...data }) + "\n";
  fs.appendFile(path.join(__dirname, "bookings.log"), line, () => {});
}

// ---------- web server ----------
const TYPES = {
  ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".json": "application/json",
  ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp",
  ".ico": "image/x-icon", ".txt": "text/plain; charset=utf-8", ".mp4": "video/mp4",
};

function send(res, code, obj) {
  res.writeHead(code, { "Content-Type": "application/json" });
  res.end(JSON.stringify(obj, null, 2));
}
function readBody(req) {
  return new Promise((resolve, reject) => {
    let d = "";
    req.on("data", (c) => { d += c; if (d.length > 1e5) req.destroy(); });
    req.on("end", () => { try { resolve(d ? JSON.parse(d) : {}); } catch (e) { reject(e); } });
    req.on("error", reject);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, BASE_URL);
  // Let the website on your own domain (static hosting) use this payment server.
  const origin = req.headers.origin || "";
  if (url.pathname.startsWith("/api/") && ALLOWED_ORIGINS.includes(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  }
  if (req.method === "OPTIONS") { res.writeHead(204); return res.end(); }
  try {
    if (req.method === "GET" && url.pathname === "/api/config") {
      return send(res, 200, { mock: MOCK, currency: CURRENCY, items: Object.keys(PRODUCTS).length });
    }
    if (req.method === "POST" && url.pathname === "/api/checkout") {
      const { cart, customer, booking } = await readBody(req);
      const out = await createCheckout(Array.isArray(cart) ? cart : [], customer, booking);
      console.log(`[checkout] ${out.reference_id} ${out.url}`);
      return send(res, 200, out);
    }
    if (req.method === "GET" && url.pathname === "/api/status") {
      return send(res, 200, await checkStatus(url.searchParams.get("ref") || ""));
    }
    if (req.method === "POST" && url.pathname === "/api/mock-result" && MOCK) {
      const { ref, status } = await readBody(req);
      const o = orders.get(ref);
      if (o && ["paid", "failed", "cancelled"].includes(status)) { o.mockStatus = status; logBooking(ref, "status: " + status + " (mock)", {}); }
      return send(res, 200, { ok: !!o });
    }

    // static website files (folders serve their index.html). Never serve server files or hidden files.
    let file = decodeURIComponent(url.pathname);
    if (/^\/(server|\.)/i.test(file) || /\/\./.test(file) || /bookings\.log$/i.test(file)) { res.writeHead(404); return res.end("Not found"); }
    if (file.endsWith("/")) file += "index.html";
    let full = path.join(PUBLIC, path.normalize(file).replace(/^(\.\.[\/\\])+/, ""));
    if (!full.startsWith(PUBLIC)) return send(res, 403, { error: "forbidden" });
    fs.stat(full, (err, st) => {
      if (!err && st.isDirectory()) { res.writeHead(301, { Location: url.pathname + "/" }); return res.end(); }
      fs.readFile(full, (err2, buf) => {
        if (err2) { res.writeHead(404, { "Content-Type": "text/html" }); return res.end('<h1>Page not found</h1><a href="/">Back to First Step Move</a>'); }
        const ext = path.extname(full).toLowerCase();
        res.writeHead(200, { "Content-Type": TYPES[ext] || "application/octet-stream", "Cache-Control": ext === ".jpg" ? "public, max-age=604800" : "no-cache" });
        res.end(buf);
      });
    });
  } catch (e) {
    console.error("[error]", e.message, e.details || "");
    send(res, e.status && e.status < 600 ? e.status : 500, { error: e.message, details: e.details || null });
  }
});

server.listen(PORT, () => {
  console.log(`\nFirst Step Move website running at ${BASE_URL}`);
  console.log(`Rental items with prices: ${Object.keys(PRODUCTS).length}`);
  console.log(MOCK
    ? "MODE: MOCK (no NOMOD_API_KEY set). No real payment will be made.\n"
    : "MODE: LIVE Nomod API. Payments are REAL.\n");
});

function loadEnvFile(file) {
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}
