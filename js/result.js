// Used by success / failed / cancelled pages: asks our server for the real
// payment status from Nomod, so the page never trusts the link alone.
(async function () {
  const ref = new URLSearchParams(location.search).get("ref");
  const st = document.getElementById("status"), sum = document.getElementById("summary");
  document.getElementById("ref").textContent = ref || "(none)";
  if (!ref) { st.textContent = "No booking reference in the link."; return; }
  try {
    const r = await fetch(((window.MEDIAABC||{}).API_BASE||"")+"/api/status?ref=" + encodeURIComponent(ref));
    const d = await r.json();
    if (!r.ok) throw new Error(d.error || "Status check failed");
    if (!d.found) { st.textContent = d.message; return; }
    const s = String(d.status || "unknown").toLowerCase();
    st.textContent = (s === "paid" ? "✓ Paid: " : "Payment status: " + s + " · ") + "AED " + Number(d.amount).toLocaleString("en-US", {minimumFractionDigits: 2});
    st.className = "status " + (s === "paid" ? "ok" : "bad");
    if (d.items && d.items.length) {
      sum.innerHTML = '<div class="rsum">' + d.items.map(i => `<div><span>${i.name} × ${i.quantity}</span><b>AED ${Number(i.total).toLocaleString("en-US")}</b></div>`).join("") +
        (d.booking && d.booking.start ? `<div class="muted"><span>Dates</span><span>${d.booking.start} to ${d.booking.end || "?"}</span></div>` : "") + "</div>";
    }
    if (s === "paid") { try { localStorage.removeItem("mabc-cart"); } catch (e) {} }
  } catch (e) {
    st.textContent = "Could not check status: " + e.message;
    st.className = "status bad";
  }
})();
