import { teams } from "./data.js";
import { loadSavedWishlist, money, saveStorage } from "./storage.js";
import { initCart } from "./cart.js";

const stage = document.getElementById("stage");
const pagination = document.getElementById("pagination");
const details = document.getElementById("productDetails");

let selected = 0;
let preview = 0;
let wishlist = loadSavedWishlist();
const cards = [];

function relativeSlot(index) {
  return index - preview;
}

function render() {
  cards.forEach((card, index) => {
    const slot = relativeSlot(index);

    card.style.setProperty("--slot", slot);
    card.classList.toggle("is-active", index === preview);
    card.classList.toggle("is-near", Math.abs(slot) === 1);
    card.classList.toggle("is-far", Math.abs(slot) === 2);
    card.style.zIndex = String(10 - Math.abs(slot));
    card.setAttribute("aria-pressed", String(index === selected));
  });

  [...pagination.children].forEach((dot, index) => {
    dot.classList.toggle("active", index === preview);
  });

  const team = teams[preview];
  document.documentElement.style.setProperty("--accent", team.color);

  const introRule = document.querySelector(".intro-rule");
  introRule.style.background = team.color;
  introRule.style.boxShadow = `0 0 18px ${team.color}`;

  const featured = document.getElementById("featured");
  featured.style.setProperty("--accent", team.color);
  document.getElementById("featuredMeta").textContent =
    `${team.flag} ${team.country} · FEATURED PLAYER`;
  document.getElementById("featuredTitle").textContent = team.title;
  document.getElementById("featuredDescription").textContent =
    `${team.description} Featured player: ${team.player} · #${team.number}.`;
  document.getElementById("featuredPrice").textContent = money(team.price);
}

function setPreview(index, makeSelected = false) {
  let next = Math.max(0, Math.min(teams.length - 1, index));
  const direction = next >= preview ? 1 : -1;

  while (cards[next]?.hidden && next >= 0 && next < teams.length) {
    const candidate = next + direction;

    if (candidate < 0 || candidate >= teams.length) {
      break;
    }

    next = candidate;
  }

  if (cards[next]?.hidden) {
    return;
  }

  preview = next;

  if (makeSelected) {
    selected = preview;
  }

  render();
}

function buildCards() {
  teams.forEach((team, index) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "team-card";
    card.dataset.team = team.id;
    card.style.setProperty("--team", team.color);
    card.style.setProperty("--glow", team.glow);
    card.setAttribute(
      "aria-label",
      `Select ${team.country} jersey, ${team.player}, number ${team.number}`,
    );

    card.innerHTML = `
      <div class="jersey-wrap">
        <img src="${team.image}" alt="${team.country} football jersey" draggable="false">
      </div>
      <div class="info">
        <div class="country"><span class="flag">${team.flag}</span>${team.country}</div>
        <div class="player">${team.player}</div>
        <div class="number">${team.number}</div>
        <div class="select-label">SELECT JERSEY</div>
      </div>
    `;

    card.addEventListener("focus", () => setPreview(index));
    card.addEventListener("click", () => setPreview(index, true));
    stage.appendChild(card);
    cards.push(card);

    const dot = document.createElement("button");
    dot.type = "button";
    dot.setAttribute("aria-label", `Show ${team.country}`);
    dot.addEventListener("click", () => setPreview(index, true));
    pagination.appendChild(dot);
  });
}

function buildDetails() {
  teams.forEach((team) => {
    const section = document.createElement("article");
    section.className = "product-detail";
    section.id = `detail-${team.id}`;
    section.style.setProperty("--team", team.color);
    section.style.setProperty("--glow", team.glow);

    section.innerHTML = `
      <div class="detail-visual">
        <img class="${team.id}" src="${team.image}" alt="${team.country} jersey" loading="lazy">
      </div>
      <div class="detail-copy">
        <div class="detail-topline">
          <span class="detail-flag">${team.flag}</span>
          <span>${team.country} · ${team.player} #${team.number}</span>
        </div>
        <h3>${team.title}</h3>
        <div class="player-line">Featured player: ${team.player} · Number ${team.number}</div>
        <div class="price">${money(team.price)}</div>
        <div class="brand-chip">JERSEY BRAND · ${team.brand}</div>
        <div class="detail-spacer"></div>
        <p class="why-title">Jersey highlights</p>
        <ul class="why-list">
          ${team.why.map((item) => `<li>${item}</li>`).join("")}
        </ul>
        <p class="detail-note">Visual shown is based on the jersey image supplied for this HATRIKE collection.</p>
        <div class="detail-actions">
          <button class="detail-add" type="button" data-add="${team.id}">
            ADD TO CART · ${money(team.price)}
          </button>
          <button class="wishlist-button" type="button" data-wishlist="${team.id}" aria-pressed="false">
            ♡ SAVE
          </button>
        </div>
        <a class="back-top" href="#top">↑ BACK TO SHOWCASE</a>
      </div>
    `;

    details.appendChild(section);
  });
}

// Preview the card directly under the pointer without carousel wraparound.
stage.addEventListener("pointerover", (event) => {
  if (event.pointerType !== "mouse") {
    return;
  }

  const card = event.target.closest(".team-card");

  if (!card) {
    return;
  }

  const index = cards.indexOf(card);

  if (index >= 0) {
    setPreview(index);
  }
});

stage.addEventListener("pointerleave", () => setPreview(selected));
document.getElementById("prev").addEventListener("click", () => setPreview(preview - 1, true));
document.getElementById("next").addEventListener("click", () => setPreview(preview + 1, true));

document.addEventListener("keydown", (event) => {
  if (event.key === "ArrowLeft") {
    setPreview(preview - 1, true);
  }

  if (event.key === "ArrowRight") {
    setPreview(preview + 1, true);
  }
});

buildCards();
buildDetails();
render();

const cartUI = initCart({
  teams,
  getFeaturedTeam: () => teams[preview],
});

// Highlight the product detail currently visible on screen.
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) {
        return;
      }

      document.querySelectorAll(".product-detail").forEach((element) => {
        element.classList.remove("is-current");
      });

      entry.target.classList.add("is-current");
    });
  },
  {
    rootMargin: "-28% 0px -48% 0px",
    threshold: 0,
  },
);

document.querySelectorAll(".product-detail").forEach((element) => {
  observer.observe(element);
});

// Collection search, brand filtering, and price sorting.
const collectionTools = document.createElement("div");
collectionTools.className = "collection-tools";
collectionTools.innerHTML = `
  <label class="tool-search">
    <span>SEARCH JERSEYS</span>
    <input id="jerseySearch" type="search" placeholder="Country, player or jersey…" autocomplete="off">
  </label>
  <label class="tool-filter">
    <span>BRAND</span>
    <select id="brandFilter">
      <option value="all">All brands</option>
      <option value="ADIDAS">Adidas</option>
      <option value="NIKE">Nike</option>
    </select>
  </label>
  <label class="tool-sort">
    <span>SORT BY</span>
    <select id="priceSort">
      <option value="default">Featured order</option>
      <option value="low">Price: low to high</option>
      <option value="high">Price: high to low</option>
      <option value="country">Country: A–Z</option>
    </select>
  </label>
  <p id="resultsCount" aria-live="polite"></p>
`;

document.querySelector(".details-heading").appendChild(collectionTools);

const searchInput = document.getElementById("jerseySearch");
const brandFilter = document.getElementById("brandFilter");
const priceSort = document.getElementById("priceSort");
const resultsCount = document.getElementById("resultsCount");

function applyCollectionTools() {
  const query = searchInput.value.trim().toLowerCase();
  const brand = brandFilter.value;
  const visible = teams.filter((team) => {
    const matchesBrand = brand === "all" || team.brand === brand;
    const searchableText = `${team.country} ${team.player} ${team.title} ${team.brand}`.toLowerCase();

    return matchesBrand && searchableText.includes(query);
  });
  const visibleIds = new Set(visible.map((team) => team.id));

  teams.forEach((team, index) => {
    cards[index].hidden = !visibleIds.has(team.id);
    pagination.children[index].hidden = !visibleIds.has(team.id);
    document.getElementById(`detail-${team.id}`).hidden = !visibleIds.has(team.id);
  });

  const sorted = [...visible];

  if (priceSort.value === "low") {
    sorted.sort((first, second) => first.price - second.price);
  }

  if (priceSort.value === "high") {
    sorted.sort((first, second) => second.price - first.price);
  }

  if (priceSort.value === "country") {
    sorted.sort((first, second) => first.country.localeCompare(second.country));
  }

  sorted.forEach((team) => {
    details.appendChild(document.getElementById(`detail-${team.id}`));
  });

  resultsCount.textContent = `${visible.length} of ${teams.length} jerseys`;

  if (!visibleIds.has(teams[preview].id) && visible.length > 0) {
    setPreview(teams.findIndex((team) => team.id === visible[0].id), true);
  }
}

searchInput.addEventListener("input", applyCollectionTools);
brandFilter.addEventListener("change", applyCollectionTools);
priceSort.addEventListener("change", applyCollectionTools);

// Wishlist state is saved locally and restored when the page is reopened.
function refreshWishlist() {
  document.querySelectorAll("[data-wishlist]").forEach((button) => {
    const saved = wishlist.includes(button.dataset.wishlist);

    button.classList.toggle("is-saved", saved);
    button.setAttribute("aria-pressed", String(saved));
    button.setAttribute("aria-label", saved ? "Remove from wishlist" : "Save to wishlist");
    button.title = saved ? "Remove from wishlist" : "Save to wishlist";
    button.innerHTML = saved
      ? '<span class="heart-icon" aria-hidden="true">♥</span><span>SAVED</span>'
      : '<span class="heart-icon" aria-hidden="true">♡</span><span>SAVE</span>';
  });

  saveStorage("hatrike-wishlist", wishlist);
}

document.addEventListener("click", (event) => {
  const button = event.target.closest("[data-wishlist]");

  if (!button) {
    return;
  }

  const id = button.dataset.wishlist;

  if (wishlist.includes(id)) {
    wishlist = wishlist.filter((item) => item !== id);
  } else {
    wishlist.push(id);
  }

  refreshWishlist();
});

refreshWishlist();
applyCollectionTools();

// Escape closes the active panel.
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") {
    return;
  }

  if (cartUI.isCheckoutOpen()) {
    cartUI.closeCheckout();
  } else if (cartUI.isCartOpen()) {
    cartUI.closeCart();
  }
});

// Show the football cursor and its grass trail on desktop pointers.
function setupFootballCursor() {
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    return;
  }

  const cursor = document.createElement("div");
  cursor.className = "hatrike-football-cursor";
  cursor.setAttribute("aria-hidden", "true");
  cursor.textContent = "⚽";
  document.body.appendChild(cursor);
  document.body.classList.add("hatrike-custom-cursor");

  let lastTrail = 0;

  document.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse") {
      return;
    }

    cursor.style.left = `${event.clientX}px`;
    cursor.style.top = `${event.clientY}px`;
    cursor.classList.add("is-visible");

    const now = performance.now();

    if (now - lastTrail < 24) {
      return;
    }

    lastTrail = now;

    const blade = document.createElement("span");
    blade.className = "grass-trail";
    blade.style.left = `${event.clientX + (Math.random() * 10 - 5)}px`;
    blade.style.top = `${event.clientY + (Math.random() * 10 - 5)}px`;
    blade.style.setProperty("--grass-turn", `${Math.random() * 100 - 50}deg`);
    document.body.appendChild(blade);
    blade.addEventListener("animationend", () => blade.remove(), { once: true });
  });

  document.addEventListener("pointerleave", () => cursor.classList.remove("is-visible"));
  document.addEventListener("pointerenter", (event) => {
    if (event.pointerType === "mouse") {
      cursor.classList.add("is-visible");
    }
  });
}

setupFootballCursor();
