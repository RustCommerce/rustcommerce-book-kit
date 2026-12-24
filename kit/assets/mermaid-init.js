// Renders ```mermaid fenced blocks as diagrams.
//
// mdBook emits them as <pre><code class="language-mermaid">…</code></pre>;
// we turn each into <pre class="mermaid"> and let Mermaid render it. The
// library (mermaid.min.js, a global `mermaid`) ships in the kit's release archive,
// so nothing is loaded from a third party. If it is missing, the diagram sources stay visible as
// plain code blocks.
const DARK_THEMES = ["coal", "navy", "ayu"];

function isDark() {
  const cls = document.documentElement.classList;
  return DARK_THEMES.some((t) => cls.contains(t));
}

async function render() {
  mermaid.initialize({
    startOnLoad: false,
    securityLevel: "strict",
    theme: isDark() ? "dark" : "neutral",
  });
  // suppressErrors: one invalid diagram must not stop the others.
  await mermaid.run({ querySelector: "pre.mermaid", suppressErrors: true });
}

function init() {
  if (typeof mermaid === "undefined") {
    console.warn("mermaid.min.js not found; showing diagram sources.");
    return;
  }
  for (const code of document.querySelectorAll("pre > code.language-mermaid")) {
    const target = document.createElement("pre");
    target.className = "mermaid";
    target.dataset.source = code.textContent;
    target.textContent = code.textContent;
    code.parentElement.replaceWith(target);
  }
  render();

  // Theme picker: re-render in place with the matching palette.
  new MutationObserver(() => {
    for (const pre of document.querySelectorAll("pre.mermaid")) {
      pre.removeAttribute("data-processed");
      pre.textContent = pre.dataset.source;
    }
    render();
  }).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });
}

init();
