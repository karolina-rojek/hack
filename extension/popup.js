function formatMs(ms) {
  const totalSec = Math.floor(ms / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  if (h > 0) return `${h}g ${String(m).padStart(2, "0")}m`;
  if (m > 0) return `${m}m ${String(s).padStart(2, "0")}s`;
  return `${s}s`;
}

function renderGifts(gifts) {
  const container = document.getElementById("gifts-container");
  container.innerHTML = gifts
    .map(
      (g) => `
    <div class="gift-card">
      <div class="gift-cat">${g.category}</div>
      <div class="gift-name">${g.gift}</div>
    </div>
  `
    )
    .join("");
}

function loadStatus() {
  chrome.runtime.sendMessage({ type: "GET_STATUS" }, (response) => {
    if (!response) return;

    const pct = Math.min(100, (response.totalMs / response.limitMs) * 100);

    document.getElementById("time-used").textContent = formatMs(response.totalMs);
    document.getElementById("remaining").textContent = response.isBlocked
      ? "Limit wyczerpany na dziś!"
      : `Pozostało: ${formatMs(response.remaining)}`;

    const bar = document.getElementById("bar");
    bar.style.width = pct + "%";
    if (pct >= 80) bar.classList.add("danger");
    else bar.classList.remove("danger");

    const badge = document.getElementById("status-badge");
    const statusText = document.getElementById("status-text");

    if (response.isBlocked) {
      badge.className = "status-badge blocked";
      statusText.textContent = "Zablokowany – czas na żonę!";
    } else if (pct >= 80) {
      badge.className = "status-badge blocked";
      statusText.textContent = `Uwaga! ${formatMs(response.remaining)} do limitu`;
    } else {
      badge.className = "status-badge ok";
      statusText.textContent = "Aktywny – pilnuję czasu";
    }

    if (response.gifts) renderGifts(response.gifts);
  });
}

document.getElementById("refresh-btn").addEventListener("click", () => {
  renderGifts(getMultipleGifts(3));
  loadStatus();
});

// Pin save
document.getElementById("pin-btn").addEventListener("click", () => {
  const pin = document.getElementById("pin-input").value.trim();
  if (!pin) {
    document.getElementById("pin-msg").textContent = "Podaj hasło!";
    return;
  }
  chrome.storage.local.set({ resetPin: pin }, () => {
    document.getElementById("pin-msg").textContent = "Hasło zapisane ✓";
    document.getElementById("pin-input").value = "";
    setTimeout(() => {
      document.getElementById("pin-msg").textContent = "";
    }, 3000);
  });
});

loadStatus();
