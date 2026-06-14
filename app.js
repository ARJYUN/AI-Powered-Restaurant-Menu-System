import { applyFilters, createFilterState, initFilters } from "./modules/filter.js";
import { initChatbot } from "./modules/chatbot.js";
import {
  applyStaticTranslations,
  escapeHtml,
  formatCurrency,
  getLocalizedValue,
  initLanguageToggle,
  t
} from "./modules/language.js";
import { initRecommendations } from "./modules/recommendation.js";

const state = {
  language: "en",
  menuItems: [],
  filters: createFilterState(),
  visibleItems: []
};

const elements = {
  languageToggle: document.querySelector("#languageToggle"),
  tableDisplay: document.querySelector("#tableDisplay"),
  qrImage: document.querySelector("#qrImage"),
  qrUrlInput: document.querySelector("#qrUrlInput"),
  tableInput: document.querySelector("#tableInput"),
  generateQrBtn: document.querySelector("#generateQrBtn"),
  copyQrBtn: document.querySelector("#copyQrBtn"),
  qrStatus: document.querySelector("#qrStatus"),
  filterModule: document.querySelector("#filterModule"),
  menuGrid: document.querySelector("#menuGrid"),
  menuCount: document.querySelector("#menuCount"),
  recommendationModule: document.querySelector("#recommendationModule"),
  chatbotModule: document.querySelector("#chatbotModule")
};

let filterController;
let recommendationController;
let chatbotController;

async function startApp() {
  state.menuItems = await loadMenuData();
  setupNavLinks();
  setupCustomerFlow();
  setupQrSystem();
  setupLanguageModule();
  setupFeatureModules();
  setupOrdering();
  updateScreen();
}

function setupNavLinks() {
  const params = new URLSearchParams(window.location.search);
  const table = params.get("table");
  if (!table) return;

  const links = document.querySelectorAll(".nav-links a");
  links.forEach(link => {
    if (!link.href.includes("admin.html") && !link.href.includes("setup.html")) {
      const url = new URL(link.href);
      url.searchParams.set("table", table);
      link.href = url.toString();
    }
  });
}

function setupCustomerFlow() {
  const startBtn = document.getElementById("startOrderingBtn");
  const tableInput = document.getElementById("customerTableInput");
  
  if (startBtn && tableInput) {
    const params = new URLSearchParams(window.location.search);
    if (params.get("table")) {
      tableInput.value = params.get("table");
    }
    
    startBtn.addEventListener("click", () => {
      const table = tableInput.value || "1";
      window.location.href = `menu.html?table=${table}`;
    });
  }
}

function setupOrdering() {
  if (!elements.menuGrid) return;
  const params = new URLSearchParams(window.location.search);
  
  elements.menuGrid.addEventListener('click', async (e) => {
    if (e.target.classList.contains('order-btn')) {
      const btn = e.target;
      const itemId = btn.dataset.id;
      const itemName = btn.dataset.name;
      const price = parseFloat(btn.dataset.price);
      
      // Use the URL param table, fallback to "1"
      const tableNumber = params.get("table") || "1";

      btn.disabled = true;
      btn.textContent = t("btnOrdering", state.language);

      try {
        const res = await fetch("/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ tableNumber, itemId, itemName, price })
        });
        if (res.ok) {
          btn.textContent = t("btnOrdered", state.language);
          btn.classList.replace("primary-button", "ghost-button");
          btn.style.color = "var(--ok)";
          btn.style.borderColor = "var(--ok)";
        } else {
          btn.textContent = t("btnFailed", state.language);
        }
      } catch (err) {
        btn.textContent = t("btnError", state.language);
      }
      setTimeout(() => {
        if (btn.textContent === t("btnOrdered", state.language)) {
          btn.textContent = t("btnOrderAgain", state.language);
          btn.classList.replace("ghost-button", "primary-button");
          btn.style.color = "";
          btn.style.borderColor = "";
        } else {
          btn.textContent = t("btnOrderNow", state.language);
        }
        btn.disabled = false;
      }, 3000);
    }
  });
}

async function loadMenuData() {
  const response = await fetch("/api/menu");
  if (!response.ok) {
    throw new Error("Could not load menu data");
  }
  return response.json();
}

function setupLanguageModule() {
  // Manual language toggle replaced by Google Translate widget
  state.language = 'en';
}

function setupFeatureModules() {
  if (elements.filterModule) {
    filterController = initFilters({
      container: elements.filterModule,
      menuItems: state.menuItems,
      filters: state.filters,
      getLanguage: () => state.language,
      onChange(nextFilters) {
        state.filters = nextFilters;
        updateScreen();
      }
    });
  }

  if (elements.recommendationModule) {
    recommendationController = initRecommendations({
      container: elements.recommendationModule,
      getMenuItems: () => state.menuItems,
      getLanguage: () => state.language
    });
  }

  if (elements.chatbotModule) {
    chatbotController = initChatbot({
      container: elements.chatbotModule,
      getMenuItems: () => state.menuItems,
      getVisibleItems: () => state.visibleItems,
      getLanguage: () => state.language
    });
  }
}

function updateScreen() {
  applyStaticTranslations(document, state.language);
  state.visibleItems = applyFilters(state.menuItems, state.filters);
  renderMenu();
  updateTableDisplay();

  filterController?.refresh();
  recommendationController?.refresh();
  chatbotController?.refresh();
}

function renderMenu() {
  if (!elements.menuCount || !elements.menuGrid) return;
  
  elements.menuCount.textContent = t("itemsCount", state.language, {
    count: state.visibleItems.length
  });

  if (state.visibleItems.length === 0) {
    elements.menuGrid.innerHTML = `<p class="empty-state">${t("noMenuItems", state.language)}</p>`;
    return;
  }

  elements.menuGrid.innerHTML = state.visibleItems.map((item) => {
    const itemName = escapeHtml(getLocalizedValue(item.name, state.language));
    const itemDescription = escapeHtml(getLocalizedValue(item.description, state.language));
    const dietaryTags = item.dietary.map((tag) => `<span class="tag">${escapeHtml(t(tag, state.language))}</span>`).join("");
    const allergyTags = item.allergens.length
      ? item.allergens.map((tag) => `<span class="tag">${escapeHtml(t(tag, state.language))}</span>`).join("")
      : `<span class="tag">${escapeHtml(t("noMajorAllergens", state.language))}</span>`;

    return `
      <article class="menu-card">
        <img src="${escapeHtml(item.image)}" alt="${itemName}">
        <div class="menu-card-body">
          <div class="menu-card-title">
            <h3>${itemName}</h3>
            <span class="price-pill">${formatCurrency(item.price)}</span>
          </div>
          <p>${itemDescription}</p>
          <div class="spice-meter" title="${escapeHtml(t("spiceLevel", state.language))} ${item.spiceLevel}/5">
            <span style="width: ${item.spiceLevel * 20}%"></span>
          </div>
          <div class="tag-row">${dietaryTags}${allergyTags}</div>
          <button class="primary-button order-btn" data-id="${item.id}" data-name="${itemName}" data-price="${item.price}" style="margin-top: auto; padding: 8px 12px; font-size: 0.95rem;">${t("btnOrderNow", state.language)}</button>
        </div>
      </article>
    `;
  }).join("");
}

function setupQrSystem() {
  if (!elements.tableInput || !elements.qrUrlInput || !elements.generateQrBtn || !elements.copyQrBtn) return;
  
  const params = new URLSearchParams(window.location.search);
  const table = params.get("table") || "1";
  elements.tableInput.value = table;
  elements.qrUrlInput.value = getDefaultMenuUrl();

  elements.generateQrBtn.addEventListener("click", generateQrCode);
  elements.copyQrBtn.addEventListener("click", copyQrLink);
  elements.tableInput.addEventListener("input", () => {
    updateTableDisplay();
    generateQrCode();
  });
  elements.qrUrlInput.addEventListener("change", generateQrCode);

  generateQrCode();
}

function getDefaultMenuUrl() {
  if (window.location.protocol === "file:") {
    return "http://localhost:3000/index.html";
  }

  const url = new URL(window.location.href);
  url.search = "";
  url.hash = "";
  
  // Replace the current file with index.html, or append if it's a directory
  if (url.pathname.endsWith(".html")) {
    const parts = url.pathname.split("/");
    parts[parts.length - 1] = "index.html";
    url.pathname = parts.join("/");
  } else if (!url.pathname.endsWith("/")) {
    url.pathname += "/index.html";
  } else {
    url.pathname += "index.html";
  }
  
  return url.toString();
}

function buildQrTargetUrl() {
  const url = new URL(elements.qrUrlInput.value);
  url.searchParams.set("table", elements.tableInput.value || "1");
  return url.toString();
}

function generateQrCode() {
  if (!elements.qrImage || !elements.qrStatus) return;
  try {
    const targetUrl = buildQrTargetUrl();
    elements.qrImage.src = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(targetUrl)}`;
    elements.qrStatus.textContent = t("qrReady", state.language);
    updateTableDisplay();
  } catch (error) {
    elements.qrStatus.textContent = t("invalidUrl", state.language);
  }
}

async function copyQrLink() {
  if (!elements.qrStatus) return;
  const targetUrl = buildQrTargetUrl();
  await navigator.clipboard.writeText(targetUrl);
  elements.qrStatus.textContent = t("linkCopied", state.language);
}

function updateTableDisplay() {
  if (!elements.tableDisplay) return;
  const params = new URLSearchParams(window.location.search);
  const tableValue = elements.tableInput ? elements.tableInput.value : params.get("table");
  elements.tableDisplay.textContent = t("tableLabel", state.language, {
    table: tableValue || "1"
  });
}

startApp().catch((error) => {
  document.body.innerHTML = `
    <main class="app-shell">
      <section class="panel">
        <h1>App could not start</h1>
        <p class="muted">${error.message}. Run this project through a local server such as <strong>python -m http.server 8000</strong>.</p>
      </section>
    </main>
  `;
});
