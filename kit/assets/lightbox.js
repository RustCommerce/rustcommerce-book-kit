// Full-screen viewer for diagrams and images.
//
// Click (or press Enter on) a rendered Mermaid diagram or a figure in the page
// to open it in a native <dialog> that fills the screen. Inside: mouse wheel /
// pinch or the +/− buttons to zoom, drag to pan, 0 to reset, Esc or a click on
// the backdrop to close. Works on touch screens (pointer events).
(function () {
  "use strict";

  const LABELS = {
    en: { open: "Click to enlarge", close: "Close", zoomIn: "Zoom in", zoomOut: "Zoom out", reset: "Reset" },
    fr: { open: "Cliquer pour agrandir", close: "Fermer", zoomIn: "Zoom avant", zoomOut: "Zoom arrière", reset: "Réinitialiser" },
  };
  const lang = (document.documentElement.lang || "en").slice(0, 2);
  const t = LABELS[lang] || LABELS.en;

  const MIN = 0.5;
  const MAX = 8;
  // Rendered diagram, or an image inside the page content (not the theme icons).
  const SELECTOR = "pre.mermaid > svg, .content main img";

  function decorate(root) {
    for (const el of root.querySelectorAll(SELECTOR)) {
      if (el.dataset.lightbox) continue;
      el.dataset.lightbox = "1";
      el.setAttribute("tabindex", "0");
      el.setAttribute("role", "button");
      el.setAttribute("title", t.open);
      el.classList.add("lightbox-target");
    }
  }

  function button(label, text, onClick) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "lightbox-btn";
    b.textContent = text;
    b.setAttribute("aria-label", label);
    b.title = label;
    b.addEventListener("click", (e) => {
      e.stopPropagation();
      onClick();
    });
    return b;
  }

  function open(source) {
    const dialog = document.createElement("dialog");
    dialog.className = "lightbox";
    dialog.setAttribute("aria-label", source.getAttribute("alt") || source.closest("pre")?.getAttribute("aria-label") || "");

    const stage = document.createElement("div");
    stage.className = "lightbox-stage";
    const content = source.cloneNode(true);
    for (const a of ["tabindex", "role", "title", "data-lightbox"]) content.removeAttribute(a);
    content.classList.remove("lightbox-target");
    content.classList.add("lightbox-content");
    if (content.tagName.toLowerCase() === "svg") {
      // Let the viewBox scale the diagram to the stage instead of a fixed size.
      content.removeAttribute("width");
      content.removeAttribute("height");
      content.style.maxWidth = "none";
    }
    stage.append(content);

    let scale = 1;
    let x = 0;
    let y = 0;
    const apply = () => {
      content.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
    };
    const zoomAt = (factor, cx, cy) => {
      const next = Math.min(MAX, Math.max(MIN, scale * factor));
      const k = next / scale;
      // Keep the point under the cursor fixed (coordinates relative to the stage centre).
      x = cx - (cx - x) * k;
      y = cy - (cy - y) * k;
      scale = next;
      apply();
    };
    // Coordinates are relative to the stage centre, so the centre is the origin.
    const centre = () => [0, 0];
    const reset = () => {
      scale = 1;
      x = 0;
      y = 0;
      apply();
    };

    const toolbar = document.createElement("div");
    toolbar.className = "lightbox-toolbar";
    toolbar.append(
      button(t.zoomOut, "−", () => zoomAt(1 / 1.25, ...centre())),
      button(t.zoomIn, "+", () => zoomAt(1.25, ...centre())),
      button(t.reset, "1:1", reset),
      button(t.close, "✕", () => dialog.close()),
    );

    // Wheel zoom, relative to the stage centre.
    stage.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        const r = stage.getBoundingClientRect();
        const cx = e.clientX - (r.left + r.width / 2);
        const cy = e.clientY - (r.top + r.height / 2);
        zoomAt(e.deltaY < 0 ? 1.15 : 1 / 1.15, cx, cy);
      },
      { passive: false },
    );

    // Pointer drag to pan; two pointers to pinch-zoom.
    const pointers = new Map();
    let pinch = 0;
    let moved = false;
    stage.addEventListener("pointerdown", (e) => {
      stage.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, [e.clientX, e.clientY]);
      moved = false;
      pinch = 0;
    });
    stage.addEventListener("pointermove", (e) => {
      const prev = pointers.get(e.pointerId);
      if (!prev) return;
      pointers.set(e.pointerId, [e.clientX, e.clientY]);
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
        if (pinch) zoomAt(d / pinch, 0, 0);
        pinch = d;
        moved = true;
      } else {
        const dx = e.clientX - prev[0];
        const dy = e.clientY - prev[1];
        if (Math.abs(dx) + Math.abs(dy) > 0) moved = true;
        x += dx;
        y += dy;
        apply();
      }
    });
    const end = (e) => {
      pointers.delete(e.pointerId);
      pinch = 0;
    };
    stage.addEventListener("pointerup", end);
    stage.addEventListener("pointercancel", end);
    // A plain click on the empty backdrop closes; a drag does not.
    stage.addEventListener("click", (e) => {
      if (!moved && e.target === stage) dialog.close();
    });
    stage.addEventListener("dblclick", reset);

    dialog.addEventListener("keydown", (e) => {
      if (e.key === "+" || e.key === "=") zoomAt(1.25, ...centre());
      else if (e.key === "-") zoomAt(1 / 1.25, ...centre());
      else if (e.key === "0") reset();
    });
    dialog.addEventListener("close", () => {
      dialog.remove();
      document.documentElement.classList.remove("lightbox-open");
      source.focus({ preventScroll: true });
    });

    dialog.append(stage, toolbar);
    document.body.append(dialog);
    document.documentElement.classList.add("lightbox-open");
    dialog.showModal();
  }

  document.addEventListener("click", (e) => {
    const el = e.target.closest(".lightbox-target");
    if (!el) return;
    // An image wrapped in a link keeps its link unless it is a plain image.
    e.preventDefault();
    open(el);
  });
  document.addEventListener("keydown", (e) => {
    if ((e.key === "Enter" || e.key === " ") && e.target.classList?.contains("lightbox-target")) {
      e.preventDefault();
      open(e.target);
    }
  });

  function start() {
    decorate(document);
    // Mermaid renders after load and again on theme change: decorate what appears.
    new MutationObserver(() => decorate(document)).observe(document.body, {
      childList: true,
      subtree: true,
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
