// Filtering, searching and sorting for the board. Pure functions over the
// deal list, so the board view and the counts always agree.

import { DEALS, discountOf } from "./data.js";

export const state = {
  query: "",
  category: "All",
  store: "All",
  minOff: 0,
  sort: "verdict",
};

const VERDICT_RANK = { "new-low": 0, strong: 1, routine: 2 };

export function visibleDeals() {
  const q = state.query.trim().toLowerCase();
  const picked = DEALS.filter((deal) => {
    if (state.category !== "All" && deal.category !== state.category) return false;
    if (state.store !== "All" && deal.store !== state.store) return false;
    if (discountOf(deal) < state.minOff) return false;
    if (q) {
      const hay = (deal.title + " " + deal.store + " " + deal.category).toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  const by = {
    verdict: (a, b) =>
      VERDICT_RANK[a.verdict] - VERDICT_RANK[b.verdict] ||
      discountOf(b) - discountOf(a),
    discount: (a, b) => discountOf(b) - discountOf(a),
    low: (a, b) => a.price - b.price,
    high: (a, b) => b.price - a.price,
    store: (a, b) =>
      a.store.localeCompare(b.store) || discountOf(b) - discountOf(a),
  }[state.sort];
  return picked.sort(by);
}

export function findDeal(id) {
  return DEALS.find((deal) => deal.id === id) || null;
}
