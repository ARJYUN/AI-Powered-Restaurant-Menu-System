import { escapeHtml, formatCurrency, getLocalizedValue, t } from "./language.js";

const defaultPreferences = {
  diet: "any",
  health: "any",
  spice: "any"
};

export function initRecommendations({ container, getMenuItems, getLanguage }) {
  let preferences = { ...defaultPreferences };

  function render() {
    const language = getLanguage();
    const recommendations = recommendItems(getMenuItems(), preferences).slice(0, 3);

    container.innerHTML = `
      <div class="recommendation-form">
        <label for="recommendDiet">${escapeHtml(t("dietaryNeeds", language))}</label>
        <select id="recommendDiet">
          <option value="any">${escapeHtml(t("anyPreference", language))}</option>
          <option value="veg">${escapeHtml(t("vegetarian", language))}</option>
          <option value="non-veg">Non-Veg</option>
        </select>

        <label for="recommendHealth">Health</label>
        <select id="recommendHealth">
          <option value="any">${escapeHtml(t("anyPreference", language))}</option>
          <option value="healthy">${escapeHtml(t("healthy", language))}</option>
          <option value="normal">${escapeHtml(t("comfort", language))}</option>
        </select>

        <label for="recommendSpice">${escapeHtml(t("spiceLevel", language))}</label>
        <select id="recommendSpice">
          <option value="any">${escapeHtml(t("anyPreference", language))}</option>
          <option value="spicy">${escapeHtml(t("spicy", language))}</option>
          <option value="mild">Mild</option>
        </select>
      </div>

      <div class="recommendation-list" aria-live="polite">
        ${recommendations.map((item) => recommendationCard(item, preferences, language)).join("")}
      </div>
    `;

    container.querySelector("#recommendDiet").value = preferences.diet;
    container.querySelector("#recommendHealth").value = preferences.health;
    container.querySelector("#recommendSpice").value = preferences.spice;
  }

  container.addEventListener("change", (event) => {
    if (!event.target.matches("select")) return;
    preferences = {
      diet: container.querySelector("#recommendDiet").value,
      health: container.querySelector("#recommendHealth").value,
      spice: container.querySelector("#recommendSpice").value
    };
    render();
  });

  render();

  return {
    refresh: render
  };
}

export function recommendItems(menuItems, preferences) {
  // Intelligent Menu Personalization Algorithm weights
  const DIET_WEIGHT = 2.0;
  const HEALTH_WEIGHT = 1.5;
  const SPICE_WEIGHT = 1.5;

  let maxPossibleWeight = 0;
  if (preferences.diet !== "any") maxPossibleWeight += DIET_WEIGHT;
  if (preferences.health !== "any") maxPossibleWeight += HEALTH_WEIGHT;
  if (preferences.spice !== "any") maxPossibleWeight += SPICE_WEIGHT;

  return menuItems
    .map((item) => {
      let rawScore = 0;
      
      const isVeg = item.dietary && (item.dietary.includes("vegetarian") || item.dietary.includes("vegan"));
      const isHealthy = item.tags && (item.tags.includes("healthy") || item.tags.includes("highProtein"));
      const isSpicy = item.spiceLevel >= 3;

      // Filtering out hard mismatches for diet
      if (preferences.diet === "veg" && !isVeg) return { item, score: -1 };
      if (preferences.diet === "non-veg" && isVeg) return { item, score: -1 };

      if (preferences.diet !== "any") rawScore += DIET_WEIGHT;

      if (preferences.health !== "any") {
        if (preferences.health === "healthy" && isHealthy) rawScore += HEALTH_WEIGHT;
        if (preferences.health === "normal" && !isHealthy) rawScore += HEALTH_WEIGHT;
      }

      if (preferences.spice !== "any") {
        if (preferences.spice === "spicy" && isSpicy) rawScore += SPICE_WEIGHT;
        if (preferences.spice === "mild" && !isSpicy) rawScore += SPICE_WEIGHT;
      }

      let normalizedScore = maxPossibleWeight > 0 ? (rawScore / maxPossibleWeight) * 5.0 : item.popularity || 5.0;

      return {
        item,
        score: normalizedScore
      };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || b.item.popularity - a.item.popularity)
    .map((entry) => entry.item);
}

function recommendationCard(item, preferences, language) {
  const isVeg = item.dietary && (item.dietary.includes("vegetarian") || item.dietary.includes("vegan"));
  const isHealthy = item.tags && (item.tags.includes("healthy") || item.tags.includes("highProtein"));
  const isSpicy = item.spiceLevel >= 3;

  const reasons = [];
  if (preferences.diet !== "any" && ((preferences.diet === "veg" && isVeg) || (preferences.diet === "non-veg" && !isVeg))) reasons.push("diet");
  if (preferences.health !== "any" && ((preferences.health === "healthy" && isHealthy) || (preferences.health === "normal" && !isHealthy))) reasons.push("health preferences");
  if (preferences.spice !== "any" && ((preferences.spice === "spicy" && isSpicy) || (preferences.spice === "mild" && !isSpicy))) reasons.push("spice levels");
  
  if (reasons.length === 0) reasons.push(t("recommendedForYou", language));

  return `
    <article class="mini-card">
      <strong>${escapeHtml(getLocalizedValue(item.name, language))} - ${formatCurrency(item.price)}</strong>
      <span>${escapeHtml(t("whyRecommended", language, { reason: reasons.join(" and ") }))}</span>
    </article>
  `;
}
