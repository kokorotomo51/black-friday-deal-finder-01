// Views: the deal board and the per-deal page. Every string that comes
// from the data file is escaped before it reaches the page, and every price
// is rendered from the numbers, so the discount shown always matches the
// two prices it is computed from.

import { CHECKED_LABEL, DEALS, VERDICTS, discountOf, money } from "./data.js";
import { findDeal, state, visibleDeals } from "./filters.js";

function esc(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function verdictBlock(deal) {
  const v = VERDICTS[deal.verdict];
  return (
    '<div class="verdict verdict-' + deal.verdict + '">' +
    '<span class="verdict-dot" aria-hidden="true"></span>' +
    "<span><strong>" + esc(v.label) + " — " + esc(v.hint) + ".</strong> " +
    esc(deal.evidence) + "</span></div>"
  );
}

function cardHtml(deal) {
  const off = discountOf(deal);
  return (
    '<a class="card" href="#/deal/' + esc(deal.id) + '">' +
    '<div class="card-top"><span class="store-badge">' + esc(deal.store) + "</span>" +
    '<span class="card-category">' + esc(deal.category) + "</span></div>" +
    '<h2 class="card-title">' + esc(deal.title) + "</h2>" +
    '<div class="price-row"><span class="price-now">' + money(deal.price) + "</span>" +
    '<span class="price-was">' + money(deal.was) + "</span>" +
    '<span class="off-badge">' + off + "% off</span></div>" +
    verdictBlock(deal) +
    '<div class="card-meta">Checked ' + esc(CHECKED_LABEL) + " · Source: " + esc(deal.source) + "</div>" +
    '<div class="card-cta">See the deal at ' + esc(deal.store) + " →</div>" +
    "</a>"
  );
}

export function boardHtml() {
  const shown = visibleDeals();
  const total = DEALS.length;
  if (shown.length === 0) {
    return (
      '<div class="empty"><p>No deals match those filters. ' +
      "Try widening the discount or clearing the search.</p>" +
      '<button type="button" id="clear-filters">Show all ' + total + " deals</button></div>"
    );
  }
  return '<div class="board">' + shown.map(cardHtml).join("") + "</div>";
}

function compareRows(deal) {
  const rows = [{ store: deal.store, price: deal.price, here: true }].concat(
    deal.also.map((alt) => ({ store: alt.store, price: alt.price, here: false })),
  );
  rows.sort((a, b) => a.price - b.price);
  return rows
    .map(
      (row) =>
        "<tr><td>" + esc(row.store) + (row.here ? " (this deal)" : "") + "</td><td>" +
        money(row.price) + "</td><td>" +
        (row.price === deal.price ? "Best price" : "+" + money(row.price - deal.price)) +
        "</td></tr>",
    )
    .join("");
}

export function detailHtml(id) {
  const deal = findDeal(id);
  if (!deal) {
    return (
      '<div class="detail"><a class="back-link" href="#/">← All deals</a>' +
      "<p>This deal is not on the board. The link may be out of date.</p></div>"
    );
  }
  const off = discountOf(deal);
  const saving = deal.was - deal.price;
  let compare = "";
  if (deal.also.length > 0) {
    compare =
      "<h2>Same product at other stores</h2>" +
      '<table class="compare-table"><thead><tr><th>Store</th><th>Price</th><th>Against this deal</th></tr></thead>' +
      "<tbody>" + compareRows(deal) + "</tbody></table>" +
      "<p class=\"note\">Other-store prices were read from the same roundups, at the same check time.</p>";
  }
  return (
    '<div class="detail"><a class="back-link" href="#/">← All deals</a>' +
    '<article class="detail-card">' +
    '<div class="card-top"><span class="store-badge">' + esc(deal.store) + "</span>" +
    '<span class="card-category">' + esc(deal.category) + "</span></div>" +
    "<h1>" + esc(deal.title) + "</h1>" +
    '<div class="price-row"><span class="price-now">' + money(deal.price) + "</span>" +
    '<span class="price-was">' + money(deal.was) + "</span>" +
    '<span class="off-badge">' + off + "% off — you save " + money(saving) + "</span></div>" +
    verdictBlock(deal) +
    '<table class="fact-table"><tbody>' +
    "<tr><th>Store</th><td>" + esc(deal.store) + "</td></tr>" +
    "<tr><th>Sale price</th><td>" + money(deal.price) + "</td></tr>" +
    "<tr><th>Usual price</th><td>" + money(deal.was) + "</td></tr>" +
    "<tr><th>Discount</th><td>" + off + "% (" + money(saving) + " off)</td></tr>" +
    "<tr><th>Price checked</th><td>" + esc(CHECKED_LABEL) + "</td></tr>" +
    "<tr><th>Where the price was read</th><td>" + esc(deal.source) + "</td></tr>" +
    "</tbody></table>" +
    compare +
    '<a class="store-link" href="' + esc(deal.url) + '" target="_blank" rel="noopener">View at ' + esc(deal.store) + " →</a>" +
    '<p class="note">Prices change fast on Black Friday weekend. The store page is the final word — if its price has moved, the deal has moved with it.</p>' +
    "</article></div>"
  );
}
