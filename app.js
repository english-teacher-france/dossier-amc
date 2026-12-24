const STORAGE_KEY = "amc_dossier_checklist_v1";

let appData = null;
let activeLevel = "all";
let activeTheme = "all";
let searchQuery = "";
let searchTimer = null;

async function init() {
  initScrollSpy();

  try {
    const response = await fetch("data/sujets.json");
    if (!response.ok) {
      throw new Error("Impossible de charger data/sujets.json");
    }
    appData = await response.json();

    renderSiteMeta();
    renderThemeTabs();
    renderSubjects();
    renderChecklist();
    renderSources();
    bindEvents();
  } catch (error) {
    console.error(error);
    const message = document.getElementById("subjects-container");
    message.innerHTML = "<p>Impossible de charger les sujets. Vérifie ta connexion et la présence de <code>data/sujets.json</code>, puis actualise la page.</p>";
    const count = document.getElementById("results-count");
    if (count) count.textContent = "Les résultats ne sont pas disponibles.";
  }
}

function initScrollSpy() {
  const navLinks = Array.from(document.querySelectorAll('.nav a[href^="#"]'));
  if (!navLinks.length) return;

  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  const setActiveLink = (id) => {
    navLinks.forEach((link) => {
      link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
    });
  };

  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      const id = link.getAttribute("href").slice(1);
      setActiveLink(id);
    });
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActiveLink(entry.target.id);
        }
      });
    },
    {
      rootMargin: "-25% 0px -60% 0px",
      threshold: 0,
    }
  );

  sections.forEach((section) => observer.observe(section));
}

function renderSiteMeta() {
  if (!appData?.site) return;
  document.getElementById("site-title").textContent = appData.site.title;
  document.getElementById("site-subtitle").textContent = appData.site.subtitle;
  document.getElementById("updated-at").textContent = appData.site.updatedAt;
}

function formatLevelLabel(niveau) {
  return niveau === "premiere" ? "Première" : "Terminale";
}

function renderThemeTabs() {
  const tabsContainer = document.getElementById("theme-tabs");
  tabsContainer.innerHTML =
    '<button class="tab active" data-theme="all" role="tab" aria-selected="true">Toutes les thématiques</button>';

  const themesForLevel = appData.thematiques.filter(
    (t) => activeLevel === "all" || t.niveau === activeLevel
  );

  themesForLevel.forEach((theme) => {
    const btn = document.createElement("button");
    btn.className = "tab";
    btn.dataset.theme = theme.id;
    btn.setAttribute("role", "tab");
    btn.setAttribute("aria-selected", "false");
    const prefix = activeLevel === "all" ? `${formatLevelLabel(theme.niveau)} • ` : "";
    btn.textContent = `${prefix}Thématique ${theme.numero} : ${theme.titre}`;
    tabsContainer.appendChild(btn);
  });
}

function renderSubjects() {
  const container = document.getElementById("subjects-container");
  const query = normalizeText(searchQuery.trim());
  let html = "";
  let resultCount = 0;

  const filteredThemes = appData.thematiques.filter(
    (t) =>
      (activeLevel === "all" || t.niveau === activeLevel) &&
      (activeTheme === "all" || t.id === activeTheme)
  );

  filteredThemes.forEach((theme) => {
    let axesHtml = "";

    theme.axes.forEach((axe) => {
      const matchingSujets = axe.sujets.filter((s) => {
        if (!query) return true;
        const haystack = normalizeText(`${s.pays} ${s.theme} ${s.question} ${s.conseil} ${axe.titre} ${theme.titre}`);
        return haystack.includes(query);
      });

      if (matchingSujets.length === 0) return;
      resultCount += matchingSujets.length;

      const sujetsCards = matchingSujets
        .map(
          (s) => `
          <article class="sujet-card">
            <div class="sujet-meta">
              <span class="badge badge-country">${escapeHtml(s.pays)}</span>
              <span class="badge badge-theme">${escapeHtml(s.theme)}</span>
            </div>
            <p class="sujet-question">${escapeHtml(s.question)}</p>
            <p class="sujet-conseil">${escapeHtml(s.conseil)}</p>
            ${
              s.lien
                ? `<div class="sujet-source"><a class="sujet-link" href="${escapeHtml(s.lien)}" target="_blank" rel="noopener noreferrer">Source : ${escapeHtml(s.lienLabel || "Voir l’article")} ↗</a>${s.dateConsultation ? `<span class="consultation-date">Consulté le ${escapeHtml(s.dateConsultation)}</span>` : ""}</div>`
                : ""
            }
          </article>
        `
        )
        .join("");

      axesHtml += `
        <div class="axe-block">
          <h4 class="axe-title">Axe ${axe.numero} — ${escapeHtml(axe.titre)}</h4>
          <p class="axe-desc">${escapeHtml(axe.enClair)}</p>
          <div class="sujets-grid">${sujetsCards}</div>
        </div>
      `;
    });

    if (axesHtml) {
      const levelLabel = formatLevelLabel(theme.niveau);
      html += `
        <details class="theme-block">
          <summary class="theme-header">
            <span class="badge badge-level ${theme.niveau === "premiere" ? "badge-level-premiere" : "badge-level-terminale"}">${escapeHtml(levelLabel)}</span>
            <span class="theme-heading">Thématique ${theme.numero} — «\u00A0${escapeHtml(theme.titre)}\u00A0»</span>
            <span class="theme-description">${escapeHtml(theme.description)}</span>
          </summary>
          ${axesHtml}
        </details>
      `;
    }
  });

  container.innerHTML =
    html ||
    `<p>Aucun sujet ne correspond à «\u00A0${escapeHtml(searchQuery)}\u00A0». Essaie un autre mot-clé ou réinitialise le filtre.</p>`;
  const counter = document.getElementById("results-count");
  if (counter) counter.textContent = `${resultCount} ${resultCount === 1 ? "piste" : "pistes"} affichée${resultCount === 1 ? "" : "s"}`;
}

function normalizeText(value) {
  return String(value).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("fr");
}

function renderSources() {
  const container = document.getElementById("sources-container");
  const sources = appData.sources || [];
  container.innerHTML = sources.length
    ? sources.map((source) => `<div class="source-entry"><a href="${escapeHtml(source.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(source.nom)} ↗</a><span class="source-zone">${escapeHtml(source.zone)}</span><span class="source-type">${escapeHtml(source.type)}</span></div>`).join("")
    : "<p>Aucune source recommandée n’est renseignée.</p>";
}

function getSavedChecklist() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
  } catch {
    return {};
  }
}

function saveChecklist(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.warn("La checklist ne peut pas être enregistrée dans ce navigateur.", error);
  }
}

function renderChecklist() {
  const container = document.getElementById("checklist-container");
  const saved = getSavedChecklist();

  container.innerHTML = appData.checklist
    .map((item) => {
      const checked = Boolean(saved[item.id]);
      return `
        <label class="check-item ${checked ? "done" : ""}" for="chk-${item.id}">
          <input id="chk-${item.id}" type="checkbox" data-id="${item.id}" ${checked ? "checked" : ""} />
          <div>
            <strong>${escapeHtml(item.titre)}</strong>
            <span>${escapeHtml(item.texte)}</span>
          </div>
        </label>
      `;
    })
    .join("");

  updateChecklistCount();
}

function updateChecklistCount() {
  const total = appData.checklist.length;
  const saved = getSavedChecklist();
  const done = appData.checklist.filter((item) => saved[item.id]).length;
  document.getElementById("checklist-count").textContent = `${done} / ${total}`;
}

function bindEvents() {
  document.getElementById("level-tabs").addEventListener("click", (e) => {
    const btn = e.target.closest(".tab");
    if (!btn) return;

    document.querySelectorAll("#level-tabs .tab").forEach((t) => {
      t.classList.remove("active");
      t.setAttribute("aria-selected", "false");
    });
    btn.classList.add("active");
    btn.setAttribute("aria-selected", "true");

    activeLevel = btn.dataset.level;
    activeTheme = "all";
    renderThemeTabs();
    renderSubjects();
  });

  document.getElementById("theme-tabs").addEventListener("click", (e) => {
    const btn = e.target.closest(".tab");
    if (!btn) return;

    document.querySelectorAll("#theme-tabs .tab").forEach((t) => {
      t.classList.remove("active");
      t.setAttribute("aria-selected", "false");
    });
    btn.classList.add("active");
    btn.setAttribute("aria-selected", "true");

    activeTheme = btn.dataset.theme;
    renderSubjects();
  });

  document.getElementById("search-input").addEventListener("input", (e) => {
    const value = e.target.value;
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      searchQuery = value;
      renderSubjects();
    }, 150);
  });

  document.getElementById("reset-filters").addEventListener("click", () => {
    activeLevel = "all";
    activeTheme = "all";
    searchQuery = "";
    clearTimeout(searchTimer);
    document.getElementById("search-input").value = "";
    document.querySelectorAll("#level-tabs .tab").forEach((tab) => {
      const active = tab.dataset.level === "all";
      tab.classList.toggle("active", active);
      tab.setAttribute("aria-selected", String(active));
    });
    renderThemeTabs();
    renderSubjects();
  });

  document.getElementById("checklist-container").addEventListener("change", (e) => {
    const input = e.target;
    if (input.type !== "checkbox") return;
    const saved = getSavedChecklist();
    saved[input.dataset.id] = input.checked;
    saveChecklist(saved);
    input.closest(".check-item").classList.toggle("done", input.checked);
    updateChecklistCount();
  });

  document.getElementById("reset-checklist").addEventListener("click", () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.warn("La checklist ne peut pas être effacée dans ce navigateur.", error);
    }
    renderChecklist();
  });
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

init();
