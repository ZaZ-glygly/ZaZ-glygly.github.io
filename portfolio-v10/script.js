/* Thème et animations (mémorisés dans le navigateur) */
const root = document.documentElement;
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
};

/* Apparition au défilement */
const targets = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add("is-visible"); io.unobserve(en.target); } });
  }, { threshold: 0.08 });
  targets.forEach(t => io.observe(t));
} else {
  targets.forEach(t => t.classList.add("is-visible"));
}

/* Navigation par écrans (page d'accueil uniquement) */
const screens = document.querySelectorAll(".screen");
if (screens.length) {
  const names = [...screens].map(s => s.id);
  const show = () => {
    let name = location.hash.slice(1);
    if (!names.includes(name)) name = "accueil";
    screens.forEach(s => s.classList.toggle("is-active", s.id === name));
    document.body.dataset.screen = name;
    document.querySelectorAll(".tab").forEach(t => t.classList.toggle("is-active", t.dataset.screen === name));
    window.scrollTo(0, 0);
    document.querySelectorAll(".screen.is-active .reveal").forEach(r => r.classList.add("is-visible"));
  };
  window.addEventListener("hashchange", show);
  show();
  window.addEventListener("load", () => window.scrollTo(0, 0));

  /* Menu : START / OPTIONS / EXIT, avec flèches du clavier */
  const items = [...document.querySelectorAll(".menu-item")];
  document.addEventListener("keydown", e => {
    if (document.body.dataset.screen !== "accueil") return;
    const i = items.indexOf(document.activeElement);
    if (e.key === "ArrowDown") { e.preventDefault(); items[(i + 1 + items.length) % items.length].focus(); }
    if (e.key === "ArrowUp")   { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
  });

  /* Options */
  const optBtn = document.getElementById("opt-btn");
  const panel = document.getElementById("options");
  optBtn.addEventListener("click", () => {
    const open = panel.hidden;
    panel.hidden = !open;
    optBtn.setAttribute("aria-expanded", String(open));
  });
  const swatches = document.querySelectorAll(".sw");
  const markTheme = () => swatches.forEach(s => s.classList.toggle("is-on", (root.dataset.theme || "bleu") === s.dataset.theme));
  swatches.forEach(s => s.addEventListener("click", () => {
    root.dataset.theme = s.dataset.theme; store.set("portfolio-theme", s.dataset.theme); markTheme();
  }));
  markTheme();
  const toggle = document.getElementById("motion-toggle");
  const markMotion = () => {
    const off = root.classList.contains("no-motion");
    toggle.setAttribute("aria-pressed", String(!off));
    toggle.textContent = off ? "Désactivées" : "Activées";
  };
  toggle.addEventListener("click", () => {
    const off = root.classList.toggle("no-motion");
    store.set("portfolio-motion", off ? "off" : "on"); markMotion();
  });
  markMotion();
}

/* Visionneuse d'images (pages projet) */
const shotBtns = document.querySelectorAll(".shot-btn");
if (shotBtns.length) {
  const lb = document.createElement("div");
  lb.className = "lightbox";
  lb.setAttribute("role", "dialog");
  lb.setAttribute("aria-modal", "true");
  lb.innerHTML = '<button type="button" class="lightbox-close" aria-label="Fermer">✕</button><img alt=""><p></p>';
  document.body.appendChild(lb);
  const lbImg = lb.querySelector("img"), lbCap = lb.querySelector("p");
  const close = () => lb.classList.remove("is-open");
  shotBtns.forEach(b => b.addEventListener("click", () => {
    lbImg.src = b.dataset.full; lbImg.alt = b.dataset.cap; lbCap.textContent = b.dataset.cap;
    lb.classList.add("is-open");
  }));
  lb.addEventListener("click", e => { if (e.target !== lbImg) close(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") close(); });
}
