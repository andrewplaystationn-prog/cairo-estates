/* =========================================================
   Cairo Estates — main script
   ========================================================= */

// 1) YOUR WHATSAPP NUMBER — change this one line.
//    Format: country code + number, no "+", no spaces, no leading 0.
//    Example: Egyptian mobile 010 1234 5678  ->  "201012345678"
const WHATSAPP_NUMBER = "201000000000";

function whatsappLink(message) {
  return "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(message);
}

// Every link with a data-wa="..." attribute becomes a WhatsApp chat link
// with that message already typed in.
document.querySelectorAll("[data-wa]").forEach(function (link) {
  link.href = whatsappLink(link.dataset.wa || "Hello Cairo Estates, I'd like more information.");
  link.target = "_blank";
  link.rel = "noopener";
});

// 2) Header turns solid when you scroll down
const header = document.querySelector(".header");
function updateHeader() {
  if (header) header.classList.toggle("scrolled", window.scrollY > 40);
}
window.addEventListener("scroll", updateHeader);
updateHeader();

// 3) Phone menu (the "hamburger" button)
const toggle = document.querySelector(".nav__toggle");
const links = document.querySelector(".nav__links");
function setMenu(open) {
  toggle.classList.toggle("open", open);
  links.classList.toggle("open", open);
  if (header) header.classList.toggle("menu-open", open);
  toggle.setAttribute("aria-expanded", open);
  toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  document.body.style.overflow = open ? "hidden" : "";
}
if (toggle && links) {
  toggle.addEventListener("click", function () {
    setMenu(!links.classList.contains("open"));
  });
  // Close the menu after tapping a link
  links.querySelectorAll("a").forEach(function (a) {
    a.addEventListener("click", function () { setMenu(false); });
  });
}

// 4) If a photo fails to load, hide it (a gold/navy gradient shows instead)
document.querySelectorAll(".card__image img").forEach(function (img) {
  img.addEventListener("error", function () { img.style.display = "none"; });
});

// 4b) Homepage featured cards: show the price per m², worked out from
//     the card's data-price and data-size, e.g. "≈ EGP 67,619 per m²"
document.querySelectorAll(".card[data-price][data-size] .card__ppm").forEach(function (el) {
  const card = el.closest(".card");
  const perM2 = Math.round(Number(card.dataset.price) / Number(card.dataset.size));
  if (perM2 > 0 && isFinite(perM2)) {
    el.innerHTML = "≈ <strong>EGP " + perM2.toLocaleString("en-US") + "</strong> per m²";
  }
});

// 5) Listings page filters
const areaFilter = document.getElementById("filter-area");
const bedsFilter = document.getElementById("filter-beds");
const priceFilter = document.getElementById("filter-price");
const cards = document.querySelectorAll("#listings .card");
const countText = document.getElementById("results-count");
const noResults = document.getElementById("no-results");

function applyFilters() {
  let shown = 0;
  cards.forEach(function (card) {
    const area = areaFilter.value;
    const beds = bedsFilter.value;
    const maxPrice = Number(priceFilter.value);

    const matchArea = area === "all" || card.dataset.area === area;
    const matchBeds = beds === "all" || Number(card.dataset.beds) >= Number(beds);
    const matchPrice = !maxPrice || Number(card.dataset.price) <= maxPrice;

    const visible = matchArea && matchBeds && matchPrice;
    card.style.display = visible ? "" : "none";
    if (visible) shown++;
  });
  countText.textContent = "Showing " + shown + " of " + cards.length + " apartments";
  noResults.style.display = shown === 0 ? "block" : "none";
}

if (areaFilter && bedsFilter && priceFilter) {
  // Pre-select filters sent from the homepage search bar
  // (e.g. listings.html?area=maadi&beds=2&price=8000000)
  const params = new URLSearchParams(window.location.search);
  [[areaFilter, "area"], [bedsFilter, "beds"], [priceFilter, "price"]].forEach(function (pair) {
    const value = params.get(pair[1]);
    if (value && pair[0].querySelector('option[value="' + CSS.escape(value) + '"]')) {
      pair[0].value = value;
    }
  });

  [areaFilter, bedsFilter, priceFilter].forEach(function (el) {
    el.addEventListener("change", applyFilters);
  });

  // "Reset" in the filter bar and "Reset Filters" in the empty-results box
  function resetFilters() {
    areaFilter.value = "all";
    bedsFilter.value = "all";
    priceFilter.value = "0";
    applyFilters();
  }
  document.querySelectorAll("#filter-reset, [data-reset-filters]").forEach(function (button) {
    button.addEventListener("click", resetFilters);
  });

  // Sort menu: re-orders the cards. "Recommended" restores the original order
  // (the order the cards are written in listings.html).
  const sortSelect = document.getElementById("sort-by");
  const grid = document.getElementById("listings");
  const originalOrder = Array.prototype.slice.call(cards);
  if (sortSelect && grid) {
    sortSelect.addEventListener("change", function () {
      const sorted = originalOrder.slice();
      const by = sortSelect.value;
      if (by === "price-asc") sorted.sort(function (a, b) { return a.dataset.price - b.dataset.price; });
      if (by === "price-desc") sorted.sort(function (a, b) { return b.dataset.price - a.dataset.price; });
      if (by === "size-desc") sorted.sort(function (a, b) { return b.dataset.size - a.dataset.size; });
      sorted.forEach(function (card) { grid.appendChild(card); });
    });
  }

  applyFilters();
}

// 6) Contact form — sends the enquiry to your WhatsApp
//    (no server needed, so it works on free hosting)
const form = document.getElementById("contact-form");
if (form) {
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    const data = new FormData(form);
    const message =
      "New enquiry from the Cairo Estates website\n\n" +
      "Name: " + data.get("name") + "\n" +
      "Phone: " + data.get("phone") + "\n" +
      "Email: " + (data.get("email") || "-") + "\n" +
      "Interested in: " + data.get("interest") + "\n" +
      "Budget: " + data.get("budget") + "\n\n" +
      (data.get("message") || "");
    const link = whatsappLink(message);
    window.open(link, "_blank", "noopener");

    // Confirmation, with a backup link in case the browser blocked the new tab
    const status = document.getElementById("form-status");
    if (status) {
      status.innerHTML = "";
      const backup = document.createElement("a");
      backup.href = link;
      backup.target = "_blank";
      backup.rel = "noopener";
      backup.textContent = "open WhatsApp here";
      status.append("Thank you! Your message is ready in WhatsApp. Just press send. If it didn't open, ", backup, ".");
      status.hidden = false;
    }
  });
}

// 7) Sections fade in gently as you scroll to them (all pages).
//    Elements marked with data-reveal start hidden only if this script runs,
//    so nothing disappears if JavaScript is off.
const revealItems = document.querySelectorAll("[data-reveal]");
const prefersLessMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if (revealItems.length && "IntersectionObserver" in window && !prefersLessMotion) {
  document.documentElement.classList.add("reveal-ready");
  const revealObserver = new IntersectionObserver(function (entries) {
    entries
      .filter(function (entry) { return entry.isIntersecting; })
      .forEach(function (entry, i) {
        // items appearing together arrive one after another
        setTimeout(function () { entry.target.classList.add("is-visible"); }, i * 120);
        revealObserver.unobserve(entry.target);
      });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  revealItems.forEach(function (el) { revealObserver.observe(el); });
}

// 8) Keep the copyright year up to date
document.querySelectorAll(".year").forEach(function (el) {
  el.textContent = new Date().getFullYear();
});
