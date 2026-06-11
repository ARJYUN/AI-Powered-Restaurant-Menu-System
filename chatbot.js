// Module-level setup
window.restaurantApp = window.restaurantApp || {};
const restaurantApp = window.restaurantApp;

function initChatbot() {
  restaurantApp.chatbotInitialized = true;
  restaurantApp.chatbotScriptLoaded = true;

  const chatMessages = document.getElementById('chatMessages');
  const chatForm = document.getElementById('chatForm');
  const chatInput = document.getElementById('chatInput');
  const chatStatus = document.getElementById('chatStatus');
  const quickReplyButtons = document.querySelectorAll('.quick-reply');
  let menuData = getMenuData();

  function getMenuData() {
    if (typeof restaurantApp.getMenuData === 'function') {
      return restaurantApp.getMenuData();
    }

    return [];
  }

  function normalizeText(value) {
    return String(value || '')
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function setStatus(message) {
    if (chatStatus) {
      chatStatus.textContent = message;
    }
  }

  function scrollToBottom() {
    if (chatMessages) {
      chatMessages.scrollTop = chatMessages.scrollHeight;
    }
  }

  function addMessage(role, text) {
    if (!chatMessages) {
      return;
    }

    const message = document.createElement('div');
    message.className = `chat-message ${role}`;
    message.innerHTML = `<p>${escapeHtml(text)}</p>`;
    chatMessages.appendChild(message);
    scrollToBottom();
  }

  function formatItemSummary(item) {
    return `${item.name} - ${item.spiceLevel} spice, tags: ${item.tags.join(', ')}`;
  }

  function formatItemDetail(item) {
    return [
      `${item.name}`,
      `Spice level: ${item.spiceLevel}`,
      `Tags: ${item.tags.join(', ')}`,
      `Ingredients: ${item.ingredients.join(', ')}`,
    ].join('\n');
  }

  function detectRequestedSpice(text) {
    if (/\b(mild|light)\b/.test(text)) {
      return 'mild';
    }

    if (/\b(medium|balanced)\b/.test(text)) {
      return 'medium';
    }

    if (/\b(spicy|hot|fiery)\b/.test(text)) {
      return 'hot';
    }

    return '';
  }

  function detectRequestedTags(text) {
    const tags = [];

    if (/\bvegan\b/.test(text)) {
      tags.push('vegan');
    } else if (/\bvegetarian\b/.test(text) || /\bveg\b/.test(text)) {
      tags.push('vegetarian');
    }

    if (/\bgluten[- ]?free\b/.test(text) || /\bgluten\b/.test(text)) {
      tags.push('gluten-free');
    }

    if (/\bnut[- ]?free\b/.test(text) || /\bnut\b/.test(text) || /\ballergy\b/.test(text) || /\bpeanut\b/.test(text)) {
      tags.push('nut-free');
    }

    return Array.from(new Set(tags));
  }

  function findItemByName(text) {
    return menuData.find((item) => {
      const itemName = normalizeText(item.name);
      return itemName && (text.includes(itemName) || itemName.includes(text));
    });
  }

  function findItemsByIngredient(text) {
    return menuData.filter((item) => normalizeText(item.ingredients.join(' ')).includes(text));
  }

  function filterItemsByPreferences(criteria) {
    return menuData.filter((item) => {
      if (criteria.spiceLevel && item.spiceLevel !== criteria.spiceLevel) {
        return false;
      }

      return criteria.tags.every((tag) => item.tags.includes(tag));
    });
  }

  function menuContainsItem(text) {
    return menuData.some((item) => normalizeText(item.name).includes(text));
  }

  function buildRecommendation(text) {
    const tags = detectRequestedTags(text);
    const spiceLevel = detectRequestedSpice(text);
    const matches = filterItemsByPreferences({ tags, spiceLevel });

    if (!tags.length && !spiceLevel) {
      return `Here are a few menu options you can try:\n${menuData.slice(0, 3).map((item) => `- ${formatItemSummary(item)}`).join('\n')}`;
    }

    if (!matches.length) {
      const criteriaDescription = [tags.length ? tags.join(', ') : '', spiceLevel ? `${spiceLevel} spice` : '']
        .filter(Boolean)
        .join(' and ');

      return `I could not find a menu item that matches ${criteriaDescription}. Try a different combo, like vegan, hot, or gluten-free.`;
    }

    return `I found these options for you:\n${matches.map((item) => `- ${formatItemSummary(item)}`).join('\n')}`;
  }

  function buildAllergyResponse(text) {
    const tags = detectRequestedTags(text);

    if (!tags.length) {
      const safeItems = menuData.filter((item) => item.tags.includes('nut-free'));

      if (!safeItems.length) {
        return 'I do not have allergy-safe recommendations in the menu data right now.';
      }

      return `Nut-free choices include:\n${safeItems.map((item) => `- ${formatItemSummary(item)}`).join('\n')}`;
    }

    const safeItems = menuData.filter((item) => tags.every((tag) => item.tags.includes(tag)));

    if (!safeItems.length) {
      return `I could not find a menu item that matches ${tags.join(', ')}. Please ask for a different allergy-safe option.`;
    }

    return `Here are allergy-aware options:\n${safeItems.map((item) => `- ${formatItemSummary(item)}`).join('\n')}`;
  }

  function buildIngredientResponse(text) {
    const namedItem = findItemByName(text);

    if (namedItem) {
      return formatItemDetail(namedItem);
    }

    const ingredientMatches = findItemsByIngredient(text);

    if (ingredientMatches.length) {
      return `I found these items with that ingredient:\n${ingredientMatches.map((item) => `- ${formatItemSummary(item)}`).join('\n')}`;
    }

    return 'I could not find a direct match. Try asking about a specific menu item or ingredient.';
  }

  function buildResponse(rawText) {
    const text = normalizeText(rawText);

    if (!text) {
      return 'Please type a question about the menu, ingredients, spice level, or allergy-safe choices.';
    }

    if (/\b(hi|hello|hey|good morning|good afternoon|good evening)\b/.test(text)) {
      return 'Hello! I can suggest menu items, explain ingredients, and help with vegan, spicy, or allergy-safe choices.';
    }

    if (/\b(help|what can you do|how do i use|menu assistant|chatbot)\b/.test(text)) {
      return 'Try asking things like: "Show veg options", "Recommend spicy food", "What ingredients are in Paneer Butter Masala?", or "Allergy safe food".';
    }

    if (/\b(allergy|allergen|safe|nut|gluten)\b/.test(text)) {
      return buildAllergyResponse(text);
    }

    if (/\b(vegan|vegetarian|veg|spicy|hot|mild|medium|recommend|suggest|choose|food)\b/.test(text)) {
      return buildRecommendation(text);
    }

    if (/\b(ingredient|ingredients|made of|contains|have)\b/.test(text) || menuContainsItem(text)) {
      return buildIngredientResponse(text);
    }

    const itemMatch = findItemByName(text);
    if (itemMatch) {
      return formatItemDetail(itemMatch);
    }

    return 'I can help with menu questions, ingredients, spice levels, vegan dishes, and allergy-safe choices. Try asking about a specific item or preference.';
  }

  function handleUserMessage(rawText) {
    const message = rawText.trim();

    if (!message) {
      return;
    }

    addMessage('user', message);
    addMessage('bot', buildResponse(message));
  }

  function syncMenuData() {
    menuData = getMenuData();
    setStatus(menuData.length ? 'Menu ready' : 'Waiting for menu data');
  }

  if (chatForm) {
    chatForm.addEventListener('submit', (event) => {
      event.preventDefault();
      handleUserMessage(chatInput ? chatInput.value : '');

      if (chatInput) {
        chatInput.value = '';
        chatInput.focus();
      }
    });
  }

  Array.from(quickReplyButtons).forEach((button) => {
    button.addEventListener('click', () => {
      handleUserMessage(button.dataset.prompt || button.textContent || '');

      if (chatInput) {
        chatInput.value = '';
        chatInput.focus();
      }
    });
  });

  window.addEventListener('restaurant-menu-ready', syncMenuData);
  syncMenuData();

  if (chatMessages && !chatMessages.children.length) {
    addMessage('bot', 'Hi! I am your restaurant assistant. Ask me about ingredients, vegan dishes, spicy options, or allergy-safe meals.');
  }
}

restaurantApp.initChatbot = initChatbot;

try {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initChatbot);
  } else {
    initChatbot();
  }
} catch (err) {
  console.error('Chatbot initialization error:', err.message, err.stack);
}