// language.js - Multilingual Support Module for Restaurant MVP

const translations = {
  en: {
    // UI Labels
    menuFilters: "Menu Filters",
    filterDesc: "Select dietary preferences and allergen-safe choices to see only safe menu items.",
    dietaryPref: "Dietary preferences",
    vegetarian: "Vegetarian",
    vegan: "Vegan",
    glutenFree: "Gluten-free",
    nutFree: "Nut-free",
    spiceLevelLabel: "Spice level",
    anySpice: "Any spice level",
    mild: "Mild",
    medium: "Medium",
    hot: "Hot",
    availableMenu: "Available Menu Items",
    noItems: "No items available for the selected filters.",
    ingredients: "Ingredients",
    heat: "heat",
    // Chatbot placeholders (ready for integration)
    botWelcome: "Hello! How can I help you order today?",
    botError: "I didn't quite catch that. Could you try again?"
  },
  hi: {
    // UI Labels
    menuFilters: "मेन्यू फ़िल्टर्स",
    filterDesc: "सुरक्षित मेन्यू आइटम देखने के लिए अपनी आहार प्राथमिकताएं और एलर्जी-मुक्त विकल्प चुनें।",
    dietaryPref: "आहार प्राथमिकताएं",
    vegetarian: "शाकाहारी (Veg)",
    vegan: "वेगन",
    glutenFree: "ग्लूटेन-मुक्त",
    nutFree: "नट-मुक्त",
    spiceLevelLabel: "तीखापन",
    anySpice: "कोई भी तीखापन",
    mild: "हल्का",
    medium: "मध्यम",
    hot: "तीखा",
    availableMenu: "उपलब्ध मेन्यू आइटम",
    noItems: "चुने गए फ़िल्टर्स के लिए कोई आइटम उपलब्ध नहीं है।",
    ingredients: "सामग्री",
    heat: "तीखापन",
    // Chatbot placeholders
    botWelcome: "नमस्ते! आज ऑर्डर करने में मैं आपकी क्या सहायता कर सकता हूँ?",
    botError: "मुझे समझ नहीं आया। क्या आप फिर से कोशिश कर सकते हैं?"
  },
  ml: {
    // UI Labels
    menuFilters: "മെനു ഫിൽട്ടറുകൾ",
    filterDesc: "സുരക്ഷിതമായ ഭക്ഷണസാധനങ്ങൾ കാണാൻ നിങ്ങളുടെ താല്പര്യങ്ങളും അലർജി വിവരങ്ങളും തിരഞ്ഞെടുക്കുക.",
    dietaryPref: "ഭക്ഷണ മുൻഗണനകൾ",
    vegetarian: "വെജിറ്റേറിയൻ",
    vegan: "വേഗൻ",
    glutenFree: "ഗ്ലൂട്ടൻ ഫ്രീ",
    nutFree: "നട്ട് ഫ്രീ",
    spiceLevelLabel: "എരിവിന്റെ അളവ്",
    anySpice: "ഏത് എരിവും",
    mild: "കുറഞ്ഞ എരിവ്",
    medium: "മിതമായ എരിവ്",
    hot: "കൂടിയ എരിവ്",
    availableMenu: "ലഭ്യമായ ഭക്ഷണങ്ങൾ",
    noItems: "തിരഞ്ഞെടുത്ത ഫിൽട്ടറുകൾക്ക് അനുയോജ്യമായ ഭക്ഷണങ്ങൾ ലഭ്യമല്ല.",
    ingredients: "ചേരുവകൾ",
    heat: "എരിവ്",
    // Chatbot placeholders
    botWelcome: "നമസ്കാരം! ഇന്ന് ഓർഡർ ചെയ്യാൻ ഞാൻ നിങ്ങളെ എങ്ങനെയാണ് സഹായിക്കേണ്ടത്?",
    botError: "ക്ഷമിക്കണം, മനസ്സിലായില്ല. ദയവായി വീണ്ടും ശ്രമിക്കാമോ?"
  }
};

// Global variables to keep track of system language state
let currentLanguage = 'en';

/**
 * Changes the app's current language and triggers UI changes
 * @param {string} lang - 'en', 'hi', or 'ml'
 */
function setLanguage(lang) {
  if (!translations[lang]) return;
  currentLanguage = lang;
  
  // Dispatch a custom event so other modules (like Shanil's or Chatbot) 
  // know the language changed and can re-render their data.
  const event = new CustomEvent('languageChanged', { detail: { language: lang, dictionary: translations[lang] } });
  document.dispatchEvent(event);

  updateStaticUILabels();
}

/**
 * Directly updates static text elements across the DOM based on selected dictionary
 */
function updateStaticUILabels() {
  const dict = translations[currentLanguage];

  // Map elements safely using Optional Chaining (?.) to prevent crashes if elements aren't mounted yet
  document.querySelector('.filters-panel h1') && (document.querySelector('.filters-panel h1').innerText = dict.menuFilters);
  document.querySelector('.filters-panel p') && (document.querySelector('.filters-panel p').innerText = dict.filterDesc);
  document.querySelector('.menu-panel h2') && (document.querySelector('.menu-panel h2').innerText = dict.availableMenu);
  
  const emptyStateEl = document.getElementById('emptyState');
  if (emptyStateEl) emptyStateEl.innerText = dict.noItems;

  // Legends
  const legends = document.querySelectorAll('.filter-controls legend');
  if (legends[0]) legends[0].innerText = dict.dietaryPref;
  if (legends[1]) legends[1].innerText = dict.spiceLevelLabel;

  // Form Labels (Checkbox texts)
  const vegLabel = document.getElementById('vegetarian')?.parentElement;
  if (vegLabel) vegLabel.innerHTML = `<input type="checkbox" name="vegetarian" id="vegetarian" ${document.getElementById('vegetarian').checked ? 'checked' : ''} /> ${dict.vegetarian}`;
  
  const veganLabel = document.getElementById('vegan')?.parentElement;
  if (veganLabel) veganLabel.innerHTML = `<input type="checkbox" name="vegan" id="vegan" ${document.getElementById('vegan').checked ? 'checked' : ''} /> ${dict.vegan}`;
  
  const gfLabel = document.getElementById('glutenFree')?.parentElement;
  if (gfLabel) gfLabel.innerHTML = `<input type="checkbox" name="glutenFree" id="glutenFree" ${document.getElementById('glutenFree').checked ? 'checked' : ''} /> ${dict.glutenFree}`;
  
  const nfLabel = document.getElementById('nutFree')?.parentElement;
  if (nfLabel) nfLabel.innerHTML = `<input type="checkbox" name="nutFree" id="nutFree" ${document.getElementById('nutFree').checked ? 'checked' : ''} /> ${dict.nutFree}`;

  // Select Dropdown options
  const spiceSelect = document.getElementById('spiceLevel');
  if (spiceSelect) {
    const selectedVal = spiceSelect.value;
    spiceSelect.options[0].text = dict.anySpice;
    spiceSelect.options[1].text = dict.mild;
    spiceSelect.options[2].text = dict.medium;
    spiceSelect.options[3].text = dict.hot;
    spiceSelect.value = selectedVal; // retain selection
  }
}

// Export dictionary and helper functions globally for easy integration
window.MultiLang = {
  setLanguage,
  getDictionary: () => translations[currentLanguage],
  getCurrentLanguage: () => currentLanguage
};