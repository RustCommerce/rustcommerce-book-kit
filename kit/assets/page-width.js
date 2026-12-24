// A menu-bar button to choose the width of the page column. The choice is
// remembered and shared by the languages of the book; the widths themselves are
// in page-width.css.
(function () {
  const KEY = "docs-page-width:" + new URL(`${path_to_root || "./"}../`, window.location.href).pathname;
  const WIDTHS = ["normal", "wide", "full"];
  // One entry per language of the book (LANGS in lang-switcher.js).
  const LABELS = {
    en: { title: "Column width", normal: "Normal", wide: "Wide", full: "Full" },
    fr: { title: "Largeur de la colonne", normal: "Normale", wide: "Large", full: "Pleine" },
  };
  // Lucide "move-horizontal".
  const ICON =
    '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
    'stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="m18 8 4 4-4 4"/><path d="M2 12h20"/><path d="m6 8-4 4 4 4"/></svg>';

  const bar = document.querySelector("#mdbook-menu-bar .right-buttons");
  if (!bar) return;
  const root = document.documentElement;
  const text = LABELS[root.lang] || LABELS.en;

  let width = "normal";
  try {
    const saved = localStorage.getItem(KEY);
    if (WIDTHS.includes(saved)) width = saved;
  } catch {
    // Storage refused (private mode): the choice lasts for this page.
  }
  root.dataset.pageWidth = width;

  const menu = document.createElement("details");
  menu.className = "page-width";
  const summary = document.createElement("summary");
  summary.title = text.title;
  summary.setAttribute("aria-label", text.title);
  summary.innerHTML = ICON;

  const options = document.createElement("fieldset");
  const legend = document.createElement("legend");
  legend.textContent = text.title;
  options.append(legend);
  for (const value of WIDTHS) {
    const label = document.createElement("label");
    const input = document.createElement("input");
    input.type = "radio";
    input.name = "page-width";
    input.value = value;
    input.checked = value === width;
    input.addEventListener("change", () => {
      root.dataset.pageWidth = value;
      try {
        localStorage.setItem(KEY, value);
      } catch {
        // See above.
      }
    });
    label.append(input, text[value]);
    options.append(label);
  }

  menu.append(summary, options);
  bar.prepend(menu);

  // mdBook turns the left and right arrows into page changes: keep them for the
  // radio buttons while the menu is in use.
  menu.addEventListener("keydown", (event) => {
    event.stopPropagation();
    if (event.key === "Escape" && menu.open) {
      menu.open = false;
      summary.focus();
    }
  });
  document.addEventListener("click", (event) => {
    if (!menu.contains(event.target)) menu.open = false;
  });
})();
