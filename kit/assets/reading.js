// Skip link: the first stop of the Tab key, to jump over the sidebar and the menu
// bar straight to the page (WCAG 2.4.1). Styled in reading.css.
//
// Shared by every RustCommerce book: edit it in rustcommerce-book-kit.
(function () {
  // One entry per language of the book (LANGS in lang-switcher.js).
  const LABELS = { en: "Skip to content", fr: "Aller au contenu" };

  const main = document.querySelector("#mdbook-content main");
  if (!main) return;
  main.id ||= "main-content";
  main.tabIndex = -1;

  const link = document.createElement("a");
  link.className = "skip-link";
  // With the path: 404.html has a <base href>, against which a bare fragment
  // would resolve to the home page.
  link.href = window.location.pathname + window.location.search + "#" + main.id;
  link.textContent = LABELS[document.documentElement.lang] || LABELS.en;
  document.body.prepend(link);
})();
