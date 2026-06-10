import { escapeHtml, formatCurrency, getLocalizedValue, t } from "./language.js";

export function initChatbot({ container, getMenuItems, getVisibleItems, getLanguage }) {
  const messages = [];

  function render() {
    const language = getLanguage();
    if (messages.length === 0) {
      messages.push({ sender: "bot", text: t("chatbotWelcome", language) });
    }

    container.innerHTML = `
      <div class="chat-window">
        <div class="chat-messages" id="chatMessages">
          ${messages.map((message) => `
            <div class="message ${message.sender}">${escapeHtml(message.text)}</div>
          `).join("")}
        </div>

        <div class="chip-row">
          <button class="quick-question" type="button" data-question="vegan">${escapeHtml(t("askVegan", language))}</button>
          <button class="quick-question" type="button" data-question="allergen">${escapeHtml(t("askAllergen", language))}</button>
          <button class="quick-question" type="button" data-question="recommend">${escapeHtml(t("askRecommend", language))}</button>
        </div>

        <form class="chat-form">
          <input id="chatInput" type="text" placeholder="${escapeHtml(t("chatPlaceholder", language))}" autocomplete="off">
          <button class="chat-send" type="submit">${escapeHtml(t("send", language))}</button>
        </form>
      </div>
    `;

    const messageBox = container.querySelector("#chatMessages");
    messageBox.scrollTop = messageBox.scrollHeight;
  }

  container.addEventListener("click", (event) => {
    const button = event.target.closest("[data-question]");
    if (!button) return;
    const quickQuestions = {
      vegan: "vegan options",
      allergen: "avoid nuts",
      recommend: "recommend food"
    };
    submitQuestion(quickQuestions[button.dataset.question]);
  });

  container.addEventListener("submit", (event) => {
    event.preventDefault();
    const input = container.querySelector("#chatInput");
    const question = input.value.trim();
    if (!question) return;
    submitQuestion(question);
  });

  function submitQuestion(question) {
    const language = getLanguage();
    messages.push({ sender: "user", text: question });
    messages.push({
      sender: "bot",
      text: createBotReply(question, getMenuItems(), getVisibleItems(), language)
    });
    render();
  }

  render();

  return {
    refresh: render
  };
}

export function createBotReply(question, menuItems, visibleItems, language) {
  const lowerQuestion = question.toLowerCase();

  if (lowerQuestion.includes("vegan")) {
    const items = menuItems.filter((item) => item.dietary.includes("vegan"));
    return t("botVegan", language, { items: listItems(items, language) });
  }

  if (lowerQuestion.includes("nut") || lowerQuestion.includes("allergen") || lowerQuestion.includes("allergy")) {
    const allergen = lowerQuestion.includes("dairy") ? "dairy" : lowerQuestion.includes("gluten") ? "gluten" : "nuts";
    const items = menuItems.filter((item) => !item.allergens.includes(allergen));
    return t("botAllergen", language, {
      allergen: t(allergen, language),
      items: listItems(items, language)
    });
  }

  if (lowerQuestion.includes("cheap") || lowerQuestion.includes("budget") || lowerQuestion.includes("price")) {
    const items = [...menuItems].sort((a, b) => a.price - b.price).slice(0, 3);
    return t("botBudget", language, { items: listItemsWithPrices(items, language) });
  }

  if (lowerQuestion.includes("spicy") || lowerQuestion.includes("spice")) {
    const items = menuItems.filter((item) => item.spiceLevel >= 3);
    return t("botSpicy", language, { items: listItems(items, language) });
  }

  if (lowerQuestion.includes("recommend") || lowerQuestion.includes("suggest") || lowerQuestion.includes("popular")) {
    const items = [...visibleItems].sort((a, b) => b.popularity - a.popularity).slice(0, 3);
    return t("botRecommend", language, { items: listItems(items, language) });
  }

  const matchedItem = menuItems.find((item) => {
    return Object.values(item.name).some((name) => lowerQuestion.includes(name.toLowerCase()));
  });

  if (matchedItem) {
    return `${getLocalizedValue(matchedItem.name, language)}: ${getLocalizedValue(matchedItem.description, language)} ${formatCurrency(matchedItem.price)}.`;
  }

  return t("botFallback", language);
}

function listItems(items, language) {
  if (items.length === 0) return t("noneFound", language);
  return items.slice(0, 4).map((item) => getLocalizedValue(item.name, language)).join(", ");
}

function listItemsWithPrices(items, language) {
  if (items.length === 0) return t("noneFound", language);
  return items.map((item) => `${getLocalizedValue(item.name, language)} (${formatCurrency(item.price)})`).join(", ");
}
