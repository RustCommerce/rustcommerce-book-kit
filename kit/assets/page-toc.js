// "On this page": the headings of the current page in a column on the right, with
// the section being read highlighted. Only shown on wide screens (see
// page-toc.css); elsewhere mdBook's own list of headings in the sidebar is kept.
(function () {
  const MIN_SECTIONS = 3;
  // One entry per language of the book (LANGS in lang-switcher.js).
  const TITLES = { en: "On this page", fr: "Sur cette page" };

  const main = document.querySelector("#mdbook-content main");
  const page = document.querySelector(".page");
  if (!main || !page || window.location.pathname.endsWith("/print.html")) return;

  const headings = [...main.querySelectorAll(":scope > h2[id], :scope > h3[id]")];
  // Both levels count: a page with two big parts and many subsections needs it too.
  if (headings.length < MIN_SECTIONS) return;

  const nav = document.createElement("nav");
  nav.className = "page-toc";
  nav.setAttribute("aria-labelledby", "page-toc-title");

  const title = document.createElement("p");
  title.className = "page-toc-title";
  title.id = "page-toc-title";
  title.textContent = TITLES[document.documentElement.lang] || TITLES.en;

  const list = document.createElement("ul");
  const links = headings.map((heading) => {
    const link = document.createElement("a");
    link.href = "#" + heading.id;
    link.textContent = heading.textContent.trim();
    const item = document.createElement("li");
    item.className = "page-toc-" + heading.tagName.toLowerCase();
    item.append(link);
    list.append(item);
    return link;
  });

  nav.append(title, list);
  page.append(nav);
  document.documentElement.classList.add("has-page-toc");

  let current = -1;
  function update() {
    // The section being read is the last one whose heading has passed the top
    // quarter of the window; at the very bottom, the last one.
    const limit = window.innerHeight / 4;
    let index = 0;
    headings.forEach((heading, i) => {
      if (heading.getBoundingClientRect().top <= limit) index = i;
    });
    const root = document.documentElement;
    if (window.scrollY > 0 && window.scrollY + window.innerHeight >= root.scrollHeight - 2) {
      index = headings.length - 1;
    }
    if (index === current) return;
    links[current]?.removeAttribute("aria-current");
    current = index;
    links[current].setAttribute("aria-current", "location");
    // Keep the highlighted entry visible when the list itself scrolls.
    const link = links[current];
    if (link.offsetTop < nav.scrollTop || link.offsetTop + link.offsetHeight > nav.scrollTop + nav.clientHeight) {
      nav.scrollTop = link.offsetTop - nav.clientHeight / 2;
    }
  }

  let scheduled = false;
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      update();
    });
  }
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  // Diagrams are rendered after load and move the headings.
  new ResizeObserver(schedule).observe(main);
  update();
})();
