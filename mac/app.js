(() => {
  "use strict";

  const views = new Map();
  document.querySelectorAll("[data-view]").forEach((view) => {
    views.set(view.dataset.view, view);
  });

  const titles = {
    geral: "Geral",
    sobre: "Sobre",
    bateria: "Bateria",
    garantia: "AppleCare e Garantia",
    "garantia-detalhe": "AppleCare e Garantia"
  };

  const parents = {
    geral: null,
    sobre: "geral",
    bateria: "geral",
    garantia: "geral",
    "garantia-detalhe": "garantia"
  };

  const sidebarSelection = {
    geral: "geral",
    sobre: "geral",
    bateria: "bateria",
    garantia: "geral",
    "garantia-detalhe": "geral"
  };

  const paneTitle = document.getElementById("paneTitle");
  const paneScroll = document.getElementById("paneScroll");
  const backButton = document.getElementById("toolbarBack");
  const forwardButton = document.getElementById("toolbarForward");

  let currentView = null;

  function normalizeHash() {
    const requested = (window.location.hash || "#geral").replace(/^#/, "");
    return views.has(requested) ? requested : "geral";
  }

  function render() {
    const name = normalizeHash();
    const next = views.get(name);
    if (!next) return;

    views.forEach((view, viewName) => {
      const active = viewName === name;
      view.hidden = !active;
      view.classList.toggle("is-active", active);
    });

    document.querySelectorAll(".nav-row").forEach((row) => {
      row.classList.toggle("is-selected", row.dataset.nav === sidebarSelection[name]);
    });

    paneTitle.textContent = titles[name] || "Ajustes";
    backButton.disabled = !parents[name];
    forwardButton.disabled = true;

    if (currentView !== name && paneScroll) {
      paneScroll.scrollTop = 0;
    }

    currentView = name;
  }

  function navigate(name) {
    if (!views.has(name)) return;
    if (window.location.hash === `#${name}`) {
      render();
    } else {
      window.location.hash = name;
    }
  }

  if (!window.location.hash) {
    window.history.replaceState(null, "", "#geral");
  }

  window.addEventListener("hashchange", render);

  document.querySelectorAll("[data-nav]").forEach((element) => {
    element.addEventListener("click", () => {
      navigate(element.dataset.nav);
    });
  });

  backButton.addEventListener("click", () => {
    const name = normalizeHash();
    const parent = parents[name];
    if (parent) navigate(parent);
  });

  forwardButton.addEventListener("click", () => {
    // A navegação para frente não é usada nesta simulação.
  });

  render();

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("sw.js").catch(() => {
        // O app continua funcionando online caso o service worker falhe.
      });
    });
  }
})();
