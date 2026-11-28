// Wiring: the controls, the count line, hash routing between the board and
// a deal's page, and the footer methodology note. No network calls: the
// whole board is the data file, and the store links are plain links out.

import { CATEGORIES, CHECKED_LABEL, DEALS, STORES } from "./data.js";
import { state } from "./filters.js";
import { boardHtml, detailHtml } from "./render.js";

const app = document.getElementById("app");
const searchInput = document.getElementById("search");
const categoryRow = document.getElementById("categories");
const storeSelect = document.getElementById("store");
const discountSelect = document.getElementById("discount");
const sortSelect = document.getElementById("sort");
const countLine = document.getElementById("count");
const checkedLine = document.getElementById("checked-line");

function option(value, label) {
  const el = document.createElement("option");
  el.value = value;
  el.textContent = label;
  return el;
}

CATEGORIES.forEach((category) => {
  const chip = document.createElement("button");
  chip.type = "button";
  chip.className = "chip";
  chip.textContent = category;
  chip.setAttribute("aria-pressed", category === state.category ? "true" : "false");
  chip.addEventListener("click", () => {
    state.category = category;
    render();
  });
  categoryRow.appendChild(chip);
});
const allChip = document.createElement("button");
allChip.type = "button";
allChip.className = "chip";
allChip.textContent = "All categories";
allChip.setAttribute("aria-pressed", "true");
allChip.addEventListener("click", () => {
  state.category = "All";
  render();
});
categoryRow.prepend(allChip);

storeSelect.appendChild(option("All", "All stores"));
STORES.forEach((store) => storeSelect.appendChild(option(store, store)));
discountSelect.appendChild(option("0", "Any discount"));
discountSelect.appendChild(option("25", "25% off or more"));
discountSelect.appendChild(option("40", "40% off or more"));
discountSelect.appendChild(option("50", "50% off or more"));

searchInput.addEventListener("input", () => {
  state.query = searchInput.value;
  render();
});
storeSelect.addEventListener("change", () => {
  state.store = storeSelect.value;
  render();
});
discountSelect.addEventListener("change", () => {
  state.minOff = Number(discountSelect.value);
  render();
});
sortSelect.addEventListener("change", () => {
  state.sort = sortSelect.value;
  render();
});

function syncChips() {
  categoryRow.querySelectorAll(".chip").forEach((chip) => {
    const mine =
      (chip.textContent === "All categories" && state.category === "All") ||
      chip.textContent === state.category;
    chip.setAttribute("aria-pressed", mine ? "true" : "false");
  });
}

function render() {
  syncChips();
  const hash = window.location.hash;
  const match = hash.match(/^#\/deal\/([a-z0-9-]+)$/);
  if (match) {
    document.querySelector(".controls").hidden = true;
    app.innerHTML = detailHtml(match[1]);
    countLine.textContent = "";
    window.scrollTo(0, 0);
    return;
  }
  document.querySelector(".controls").hidden = false;
  app.innerHTML = boardHtml();
  const clear = document.getElementById("clear-filters");
  if (clear) {
    clear.addEventListener("click", () => {
      state.query = "";
      state.category = "All";
      state.store = "All";
      state.minOff = 0;
      searchInput.value = "";
      storeSelect.value = "All";
      discountSelect.value = "0";
      render();
    });
  }
  const shown = app.querySelectorAll(".card").length;
  countLine.innerHTML =
    "Showing <strong>" + shown + "</strong> of <strong>" + DEALS.length + "</strong> deals";
}

checkedLine.textContent =
  "All " + DEALS.length + " prices checked " + CHECKED_LABEL + " from deals roundups that name each store.";

// Shareable filtered views: ?q=, ?category=, ?store=, ?minoff= and ?sort=
// preset the controls on load, so a filtered board can be linked to.
const params = new URLSearchParams(window.location.search);
if (params.has("q")) {
  state.query = params.get("q");
  searchInput.value = state.query;
}
if (params.has("category") && CATEGORIES.includes(params.get("category"))) {
  state.category = params.get("category");
}
if (params.has("store") && (params.get("store") === "All" || STORES.includes(params.get("store")))) {
  state.store = params.get("store");
  storeSelect.value = state.store;
}
if (params.has("minoff") && ["0", "25", "40", "50"].includes(params.get("minoff"))) {
  state.minOff = Number(params.get("minoff"));
  discountSelect.value = params.get("minoff");
}
if (params.has("sort") && ["verdict", "discount", "low", "high", "store"].includes(params.get("sort"))) {
  state.sort = params.get("sort");
  sortSelect.value = state.sort;
}

window.addEventListener("hashchange", render);
render();
