import { escapeHtml, formatCurrency, getLocalizedValue, t } from "./language.js";

const defaultPreferences = {
  dietary: "any",
  mood: "any",
  budget: "any"
};

export function initRecommendations({ container, getMenuItems, getLanguage }) {
  let preferences = { ...defaultPreferences };

  function render() {
    const language = getLanguage();
    const recommendations = recommendItems(getMenuItems(), preferences).slice(0, 3);

    container.innerHTML = `
      <div class="recommendation-form">
        <label for="recommendDiet">${escapeHtml(t("preference", language))}</label>
        <select id="recommendDiet">
          <option value="any">${escapeHtml(t("anyPreference", language))}</option>
          <option value="vegetarian">${escapeHtml(t("vegetarian", language))}</option>
          <option value="vegan">${escapeHtml(t("vegan", language))}</option>
          <option value="glutenFree">${escapeHtml(t("glutenFree", language))}</option>
          <option value="highProtein">${escapeHtml(t("highProtein", language))}</option>
        </select>

        <label for="recommendMood">${escapeHtml(t("mood", language))}</label>
        <select id="recommendMood">
          <option value="any">${escapeHtml(t("anyMood", language))}</option>
          <option value="light">${escapeHtml(t("light", language))}</option>
          <option value="comfort">${escapeHtml(t("comfort", language))}</option>
          <option value="spicy">${escapeHtml(t("spicy", language))}</option>
          <option value="sweet">${escapeHtml(t("sweet", language))}</option>
          <option value="healthy">${escapeHtml(t("healthy", language))}</option>
        </select>

        <label for="recommendBudget">${escapeHtml(t("budget", language))}</label>
        <select id="recommendBudget">
          <option value="any">${escapeHtml(t("anyBudget", language))}</option>
          <option value="200">${escapeHtml(t("under200", language))}</option>
          <option value="300">${escapeHtml(t("under300", language))}</option>
        </select>
      </div>

      <div class="recommendation-list" aria-live="polite">
        ${recommendations.map((item) => recommendationCard(item, preferences, language)).join("")}
      </div>
    `;

    container.querySelector("#recommendDiet").value = preferences.dietary;
    container.querySelector("#recommendMood").value = preferences.mood;
    container.querySelector("#recommendBudget").value = preferences.budget;
  }

  container.addEventListener("change", (event) => {
    if (!event.target.matches("select")) return;
    preferences = {
      dietary: container.querySelector("#recommendDiet").value,
      mood: container.querySelector("#recommendMood").value,
      budget: container.querySelector("#recommendBudget").value
    };
    render();
  });

  render();

  return {
    refresh: render
  };
}

export function recommendItems(menuItems, preferences) {
  return menuItems
    .map((item) => ({
      item,
      score: scoreItem(item, preferences)
    }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.item);
}

function scoreItem(item, preferences) {
  let score = item.popularity;

  if (preferences.dietary !== "any") {
    score += item.dietary.includes(preferences.dietary) ? 35 : -80;
  }

  if (preferences.mood !== "any") {
    score += item.tags.includes(preferences.mood) ? 30 : -15;
  }

  if (preferences.budget !== "any") {
    score += item.price <= Number(preferences.budget) ? 25 : -60;
  }

  return score;
}

function recommendationCard(item, preferences, language) {
  const reasons = [];
  if (preferences.dietary !== "any" && item.dietary.includes(preferences.dietary)) reasons.push(t(preferences.dietary, language));
  if (preferences.mood !== "any" && item.tags.includes(preferences.mood)) reasons.push(t(preferences.mood, language));
  if (preferences.budget !== "any" && item.price <= Number(preferences.budget)) reasons.push(t("budget", language));
  if (reasons.length === 0) reasons.push(t("recommendedForYou", language));

  return `
    <article class="mini-card">
      <strong>${escapeHtml(getLocalizedValue(item.name, language))} - ${formatCurrency(item.price)}</strong>
      <span>${escapeHtml(t("whyRecommended", language, { reason: reasons.join(", ") }))}</span>
    </article>
  `;
}
