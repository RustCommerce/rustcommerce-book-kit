// Adds one link per other language to the menu bar. Every language is a sibling
// directory of the build output (book/en, book/fr, ...). The list comes from
// languages.js, which scripts/build.sh writes from the project's po/ files.
(function () {
  // A language's name in itself: "English", "Français".
  const name = (code) => {
    const label = new Intl.DisplayNames([code], { type: "language" }).of(code);
    return label.charAt(0).toLocaleUpperCase(code) + label.slice(1);
  };
  const here = document.documentElement.lang || "en";
  // `path_to_root` is defined by mdBook: relative path from this page to the book root.
  const root = new URL(path_to_root || "./", window.location.href);
  const page = window.location.pathname.slice(root.pathname.length);
  const bar = document.querySelector(".right-buttons");
  if (!bar) return;
  for (const code of window.BOOK_LANGS || []) {
    if (code === here) continue;
    const label = name(code);
    const a = document.createElement("a");
    a.className = "icon-button";
    a.title = label;
    a.setAttribute("aria-label", label);
    a.textContent = code.toUpperCase();
    a.style.cssText = "font-weight:600;font-size:1.4rem;line-height:1;";
    a.href = new URL(`../${code}/${page}`, root).href + window.location.hash;
    bar.prepend(a);
  }
})();
