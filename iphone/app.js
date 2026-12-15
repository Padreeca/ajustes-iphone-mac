(() => {
  "use strict";

  /* ------------------------------------------------------------------ */
  /* Navegação                                                          */
  /* ------------------------------------------------------------------ */

  const screens = new Map();
  document.querySelectorAll("[data-screen]").forEach((screen) => {
    screens.set(screen.dataset.screen, screen);
  });

  const scrollPositions = new Map();
  let currentScreen = null;

  function showScreen(name) {
    const next = screens.get(name);
    if (!next || name === currentScreen) return;

    if (currentScreen) {
      const current = screens.get(currentScreen);
      const currentScroll = current && current.querySelector(".screen-scroll");
      if (currentScroll) scrollPositions.set(currentScreen, currentScroll.scrollTop);
    }

    document.querySelectorAll(".screen").forEach((screen) => {
      screen.hidden = screen !== next;
      screen.classList.toggle("is-active", screen === next);
    });

    const nextScroll = next.querySelector(".screen-scroll");
    if (nextScroll) {
      nextScroll.scrollTop = scrollPositions.get(name) || 0;
    }

    currentScreen = name;
    window.scrollTo(0, 0);
  }

  function route() {
    const requested = (window.location.hash || "#root").replace(/^#/, "");
    showScreen(screens.has(requested) ? requested : "root");
  }

  if (!window.location.hash) {
    window.history.replaceState(null, "", "#root");
  }

  window.addEventListener("hashchange", route);
  route();

  document.querySelectorAll("[data-nav]").forEach((element) => {
    element.addEventListener("click", () => {
      const target = element.dataset.nav;
      if (screens.has(target)) {
        window.location.hash = target;
      }
    });
  });

  /* ------------------------------------------------------------------ */
  /* Interruptores (apenas visuais)                                     */
  /* ------------------------------------------------------------------ */

  document.querySelectorAll(".switch").forEach((toggle) => {
    toggle.addEventListener("click", () => {
      const isOn = toggle.classList.toggle("is-on");
      toggle.setAttribute("aria-checked", String(isOn));
    });
  });

  /* ------------------------------------------------------------------ */
  /* Dados fixos dos gráficos                                           */
  /* ------------------------------------------------------------------ */

  const level24 = [];
  for (let i = 0; i < 96; i += 1) {
    let level;
    if (i < 40) {
      // 15h -> 01h: descarga
      level = 64 - i * 1.28;
    } else if (i < 48) {
      // 01h -> 03h: carga até 80%
      level = 12 + (i - 40) * 8.5;
    } else {
      // 03h -> 15h: descarga
      level = 80 - (i - 48) * 0.72;
    }
    level = Math.max(6, Math.min(100, level));

    let tone = "green";
    if (i >= 88) {
      tone = "yellow";
    } else if (level < 20) {
      tone = "red";
    }
    level24.push({ level, tone });
  }

  // Gerador determinístico para que o gráfico seja idêntico em todo carregamento.
  function seededRandom(seed) {
    let value = seed >>> 0;
    return () => {
      value += 0x6d2b79f5;
      let t = value;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const random = seededRandom(20261215);
  const level10d = [];
  for (let day = 0; day < 10; day += 1) {
    const group = [];
    let level = 82 - day * 0.9;
    for (let slot = 0; slot < 8; slot += 1) {
      if (slot < 5) {
        level -= 4.2 + random() * 2.6;
      } else {
        level += 10.5 + random() * 4.2;
      }
      level = Math.max(9, Math.min(100, level));

      let tone = "green";
      if (day === 9 && slot >= 6) {
        tone = "yellow";
      } else if (level < 20) {
        tone = "red";
      }
      group.push({ level, tone });
    }
    level10d.push(group);
  }

  const activity24 = [];
  for (let i = 0; i < 96; i += 1) {
    const hour = (15 + i / 4) % 24;
    let minutes =
      1.5 +
      3.2 * Math.abs(Math.sin(i * 0.53)) +
      2.1 * Math.abs(Math.cos(i * 0.29));

    if (hour >= 7 && hour < 9.5) {
      const p = (hour - 7) / 2.5;
      minutes += 27 * Math.sin(p * Math.PI);
    }
    if (hour >= 12 && hour < 13.5) {
      minutes += 10;
    }
    if (hour >= 18 && hour < 22) {
      const p = (hour - 18) / 4;
      minutes += 34 * Math.sin(p * Math.PI);
    }
    if (hour >= 22 || hour < 1) {
      minutes += 7.5 * Math.abs(Math.sin(i * 0.41));
    }

    // Alguns picos isolados, como no gráfico real.
    if (i === 33 || i === 58 || i === 70 || i === 81) minutes += 19;
    if (i === 61 || i === 77) minutes += 12;

    activity24.push(Math.max(0.8, Math.min(60, minutes)));
  }

  const activity10d = [312, 248, 276, 191, 88, 134, 221, 265, 298, 283];

  const levelPlot = document.getElementById("levelPlot");
  const activityPlot = document.getElementById("activityPlot");
  const levelX = document.getElementById("levelX");
  const activityX = document.getElementById("activityX");
  const levelY = document.getElementById("levelY");
  const activityY = document.getElementById("activityY");
  const chartTitle = document.getElementById("chartTitle");
  const chartSubtitle = document.getElementById("chartSubtitle");
  const appsPeriod = document.querySelector(".apps-heading span");

  const labels24 = ["18", "21", "00", "03", "06", "09", "12", "15"];
  const labels10d = ["06", "07", "08", "09", "10", "11", "12", "13", "14", "ter 15"];

  function clearPlot(plot) {
    plot.replaceChildren();
    const grid = document.createElement("div");
    grid.className = "plot-grid";
    plot.appendChild(grid);
  }

  function addBar(parent, value, tone, minHeight) {
    const bar = document.createElement("span");
    bar.className = `bar bar--${tone}`;
    bar.style.height = `${Math.max(minHeight, value)}%`;
    parent.appendChild(bar);
  }

  function renderLevel24() {
    clearPlot(levelPlot);
    level24.forEach(({ level, tone }) => addBar(levelPlot, level, tone, 2));

    levelY.innerHTML = "<span>100%</span><span>50%</span><span>0%</span>";
    levelX.className = "x-axis";
    levelX.innerHTML = labels24.map((label) => `<span>${label}</span>`).join("");
  }

  function renderLevel10d() {
    clearPlot(levelPlot);

    level10d.forEach((group) => {
      const groupElement = document.createElement("span");
      groupElement.className = "bar-group";
      group.forEach(({ level, tone }) => addBar(groupElement, level, tone, 2));
      levelPlot.appendChild(groupElement);
    });

    levelY.innerHTML = "<span>100%</span><span>50%</span><span>0%</span>";
    levelX.className = "x-axis x-axis--10d";
    levelX.innerHTML = labels10d.map((label) => `<span>${label}</span>`).join("");
  }

  function renderActivity24() {
    clearPlot(activityPlot);
    activity24.forEach((minutes) => {
      addBar(activityPlot, (minutes / 60) * 100, "blue", 1.5);
    });

    activityY.innerHTML = "<span>60min</span><span>30min</span><span>0min</span>";
    activityX.className = "x-axis";
    activityX.innerHTML = labels24.map((label) => `<span>${label}</span>`).join("");
  }

  function renderActivity10d() {
    clearPlot(activityPlot);
    activity10d.forEach((minutes) => {
      addBar(activityPlot, (minutes / 360) * 100, "blue", 1.5);
    });

    activityY.innerHTML = "<span>6h</span><span>3h</span><span>0min</span>";
    activityX.className = "x-axis x-axis--10d";
    activityX.innerHTML = labels10d.map((label) => `<span>${label}</span>`).join("");
  }

  function setPeriod(period) {
    const is10d = period === "10d";

    document.querySelectorAll(".segment").forEach((segment) => {
      const selected = segment.dataset.period === period;
      segment.classList.toggle("is-selected", selected);
      segment.setAttribute("aria-selected", String(selected));
    });

    if (is10d) {
      renderLevel10d();
      renderActivity10d();
      if (appsPeriod) appsPeriod.textContent = "Últimos 10 Dias";
    } else {
      renderLevel24();
      renderActivity24();
      if (appsPeriod) appsPeriod.textContent = "Últimas 24 Horas";
    }

    chartTitle.textContent = "Carregado pela Última Vez até 80%";
    chartSubtitle.textContent = "há 12 horas";
  }

  document.querySelectorAll(".segment").forEach((segment) => {
    segment.addEventListener("click", () => setPeriod(segment.dataset.period));
  });

  setPeriod("24h");

  /* ------------------------------------------------------------------ */
  /* Service worker                                                     */
  /* ------------------------------------------------------------------ */

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("sw.js").catch(() => {
        // Sem problema: o app continua funcionando online.
      });
    });
  }
})();
