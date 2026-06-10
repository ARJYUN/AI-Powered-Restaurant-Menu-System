import { escapeHtml, getLocalizedValue, t } from "./language.js";

const dietaryOptions = ["vegetarian", "vegan", "glutenFree", "highProtein"];

export function createFilterState() {
  return {
    search: "",
    category: "all",
    dietary: [],
    excludedAllergens: [],
    maxSpice: 5
  };
}

export function initFilters({ container, menuItems, filters, getLanguage, onChange }) {
  let currentFilters = { ...filters };

  function render() {
    const language = getLanguage();
    const categories = getUniqueValues(menuItems, "category");
    const allergens = [...new Set(menuItems.flatMap((item) => item.allergens))];

    container.innerHTML = `
      <div class="filter-stack">
        <label for="menuSearch">${escapeHtml(t("searchPlaceholder", language))}</label>
        <input id="menuSearch" type="search" value="${escapeHtml(currentFilters.search)}" placeholder="${escapeHtml(t("searchPlaceholder", language))}">

        <label for="categoryFilter">${escapeHtml(t("category", language))}</label>
        <select id="categoryFilter">
          <option value="all">${escapeHtml(t("allCategories", language))}</option>
          ${categories.map((category) => `
            <option value="${escapeHtml(category)}" ${currentFilters.category === category ? "selected" : ""}>${escapeHtml(t(category, language))}</option>
          `).join("")}
        </select>

        <div>
          <p class="control-label">${escapeHtml(t("dietaryNeeds", language))}</p>
          <div class="checkbox-grid">
            ${dietaryOptions.map((option) => checkOption({
              type: "dietary",
              value: option,
              label: t(option, language),
              checked: currentFilters.dietary.includes(option)
            })).join("")}
          </div>
        </div>

        <div>
          <p class="control-label">${escapeHtml(t("avoidAllergens", language))}</p>
          <div class="checkbox-grid">
            ${allergens.map((allergen) => checkOption({
              type: "allergen",
              value: allergen,
              label: t(allergen, language),
              checked: currentFilters.excludedAllergens.includes(allergen)
            })).join("")}
          </div>
        </div>

        <div>
          <div class="range-row">
            <label for="spiceFilter">${escapeHtml(t("maxSpice", language))}</label>
            <strong>${currentFilters.maxSpice}/5</strong>
          </div>
          <input id="spiceFilter" type="range" min="0" max="5" value="${currentFilters.maxSpice}">
        </div>

        <button class="ghost-button" type="button" data-clear-filters>${escapeHtml(t("clearFilters", language))}</button>
      </div>
    `;
  }

  // Event delegation keeps the module independent even after it re-renders its controls.
  container.addEventListener("input", (event) => {
    if (event.target.id === "menuSearch") {
      currentFilters.search = event.target.value;
      onChange({ ...currentFilters });
    }
    if (event.target.id === "spiceFilter") {
      currentFilters.maxSpice = Number(event.target.value);
      onChange({ ...currentFilters });
    }
  });

  container.addEventListener("change", (event) => {
    if (event.target.id === "categoryFilter") {
      currentFilters.category = event.target.value;
      onChange({ ...currentFilters });
    }
    if (event.target.matches("[data-filter-type]")) {
      currentFilters = updateCheckboxFilter(currentFilters, event.target);
      onChange({ ...currentFilters });
    }
  });

  container.addEventListener("click", (event) => {
    const clearBtn = event.target.closest("[data-clear-filters]");
    if (!clearBtn) return;
    currentFilters = createFilterState();
    onChange({ ...currentFilters });
  });

  render();

  return {
    refresh() {
      render();
    }
  };
}

export function applyFilters(menuItems, filters) {
  return menuItems.filter((item) => {
    const searchableText = [
      ...Object.values(item.name),
      ...Object.values(item.description),
      item.category,
      ...item.tags
    ].join(" ").toLowerCase();

    const matchesSearch = !filters.search || searchableText.includes(filters.search.toLowerCase());
    const matchesCategory = filters.category === "all" || item.category === filters.category;
    const matchesDietary = filters.dietary.every((need) => item.dietary.includes(need));
    const avoidsAllergens = filters.excludedAllergens.every((allergen) => !item.allergens.includes(allergen));
    const matchesSpice = item.spiceLevel <= filters.maxSpice;

    return matchesSearch && matchesCategory && matchesDietary && avoidsAllergens && matchesSpice;
  });
}

function checkOption({ type, value, label, checked }) {
  return `
    <label class="check-option">
      <input type="checkbox" data-filter-type="${escapeHtml(type)}" value="${escapeHtml(value)}" ${checked ? "checked" : ""}>
      <span>${escapeHtml(label)}</span>
    </label>
  `;
}

function updateCheckboxFilter(filters, checkbox) {
  const key = checkbox.dataset.filterType === "dietary" ? "dietary" : "excludedAllergens";
  const values = new Set(filters[key]);

  if (checkbox.checked) {
    values.add(checkbox.value);
  } else {
    values.delete(checkbox.value);
  }

  return {
    ...filters,
    [key]: [...values]
  };
}

function getUniqueValues(items, key) {
  return [...new Set(items.map((item) => getLocalizedValue(item[key], "en") || item[key]))];
}
