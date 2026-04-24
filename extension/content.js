// Periodic in-page reminder banner
let bannerShown = false;
let lastBannerTime = 0;
const BANNER_INTERVAL_MS = 20 * 60 * 1000; // every 20 min on comm sites

function createBanner(gift) {
  const existing = document.getElementById("wife-reminder-banner");
  if (existing) existing.remove();

  const banner = document.createElement("div");
  banner.id = "wife-reminder-banner";
  banner.innerHTML = `
    <div class="wrb-inner">
      <span class="wrb-icon">💍</span>
      <div class="wrb-text">
        <strong>Hej, nie zapomnij o żonie!</strong>
        <span>Pomysł na prezent: <em>${gift.gift}</em></span>
      </div>
      <button class="wrb-close" title="Zamknij">✕</button>
    </div>
  `;

  document.body.appendChild(banner);

  banner.querySelector(".wrb-close").addEventListener("click", () => {
    banner.classList.add("wrb-hide");
    setTimeout(() => banner.remove(), 400);
  });

  setTimeout(() => {
    if (banner.parentNode) {
      banner.classList.add("wrb-hide");
      setTimeout(() => banner.remove(), 400);
    }
  }, 15000);
}

function showBannerIfNeeded() {
  const now = Date.now();
  if (now - lastBannerTime < BANNER_INTERVAL_MS) return;
  lastBannerTime = now;

  chrome.runtime.sendMessage({ type: "GET_STATUS" }, (response) => {
    if (!response || response.isBlocked) return;
    if (response.gifts && response.gifts.length > 0) {
      createBanner(response.gifts[0]);
    }
  });
}

// Show banner after page has settled
window.addEventListener("load", () => {
  setTimeout(showBannerIfNeeded, 5000);
});

// Re-check periodically (for SPAs)
setInterval(showBannerIfNeeded, BANNER_INTERVAL_MS);
