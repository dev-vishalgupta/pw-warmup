/**
 * Cooking To-Do - Daily AI Meal Planner & Budget Assistant
 * ES6 Vanilla JavaScript for state management, UI rendering, and Gemini API integration.
 */

// --- Application State ---
let appState = {
  apiKey: '',
  selectedModel: '', // Dynamically discovered supported model
  theme: 'light', // 'light' or 'dark'
  currentPlan: null,
  userInputs: {
    budget: 500,
    people: 2,
    time: '30',
    diet: 'Vegetarian',
    skill: 'Intermediate',
    cuisine: '',
    availableIngredients: '',
    allergies: ''
  },
  groceryCheckedState: {} // Track checklist items: { 'category-itemName': true/false }
};

// --- DOM Element Selectors ---
const DOM = {
  body: document.body,
  html: document.documentElement,
  
  // Header / Config
  btnThemeToggle: document.getElementById('btn-theme-toggle'),
  themeIcon: document.getElementById('theme-icon'),
  btnOpenSettings: document.getElementById('btn-open-settings'),
  btnCloseSettings: document.getElementById('btn-close-settings'),
  apiStatusDot: document.getElementById('api-status-dot'),
  apiWarningBanner: document.getElementById('api-warning-banner'),
  btnConfigureKey: document.getElementById('btn-configure-key'),
  settingsModal: document.getElementById('settings-modal'),
  inputApiKey: document.getElementById('input-api-key'),
  btnSaveKey: document.getElementById('btn-save-key'),
  btnClearKey: document.getElementById('btn-clear-key'),
  
  // Form (Step 1)
  form: document.getElementById('meal-plan-form'),
  inputBudget: document.getElementById('input-budget'),
  inputPeople: document.getElementById('input-people'),
  btnPeopleDec: document.getElementById('btn-people-dec'),
  btnPeopleInc: document.getElementById('btn-people-inc'),
  inputCuisine: document.getElementById('input-cuisine'),
  inputIngredients: document.getElementById('input-ingredients'),
  inputAllergies: document.getElementById('input-allergies'),
  btnGenerate: document.getElementById('btn-generate'),
  
  // Layout States
  stateEmpty: document.getElementById('state-empty'),
  stateLoading: document.getElementById('state-loading'),
  loadingStatusText: document.getElementById('loading-status-text'),
  stateError: document.getElementById('state-error'),
  errorMessageText: document.getElementById('error-message-text'),
  btnRetry: document.getElementById('btn-retry'),
  stateResults: document.getElementById('state-results'),
  
  // Meal Cards
  breakfastTitle: document.getElementById('breakfast-title'),
  breakfastTime: document.getElementById('breakfast-time'),
  breakfastCalories: document.getElementById('breakfast-calories'),
  breakfastIngredients: document.getElementById('breakfast-ingredients-list'),
  breakfastSteps: document.getElementById('breakfast-steps-list'),
  btnRegenBreakfast: document.getElementById('btn-regen-breakfast'),
  
  lunchTitle: document.getElementById('lunch-title'),
  lunchTime: document.getElementById('lunch-time'),
  lunchCalories: document.getElementById('lunch-calories'),
  lunchIngredients: document.getElementById('lunch-ingredients-list'),
  lunchSteps: document.getElementById('lunch-steps-list'),
  btnRegenLunch: document.getElementById('btn-regen-lunch'),
  
  dinnerTitle: document.getElementById('dinner-title'),
  dinnerTime: document.getElementById('dinner-time'),
  dinnerCalories: document.getElementById('dinner-calories'),
  dinnerIngredients: document.getElementById('dinner-ingredients-list'),
  dinnerSteps: document.getElementById('dinner-steps-list'),
  btnRegenDinner: document.getElementById('btn-regen-dinner'),
  
  // Grocery Checklist
  btnCopyGrocery: document.getElementById('btn-copy-grocery'),
  copyText: document.getElementById('copy-text'),
  copyIcon: document.getElementById('copy-icon'),
  groceryCategories: document.getElementById('grocery-categories-container'),
  
  // Substitutions
  substitutionsList: document.getElementById('substitutions-list-container'),
  
  // Budget
  budgetUser: document.getElementById('budget-user'),
  budgetEstimated: document.getElementById('budget-estimated'),
  budgetStatusCard: document.getElementById('budget-status-card'),
  budgetStatusIcon: document.getElementById('budget-status-icon'),
  budgetStatusText: document.getElementById('budget-status-text'),
  budgetRecBox: document.getElementById('budget-recommendation-box'),
  budgetLimitRem: document.getElementById('budget-limit-rem'),
  budgetCheaperSubsList: document.getElementById('budget-cheaper-subs-list'),
  budgetNewTotal: document.getElementById('budget-new-total'),
  budgetOkBox: document.getElementById('budget-ok-box'),
  
  // Print
  btnPrint: document.getElementById('btn-print')
};

// --- Initialization ---
function initApp() {
  loadSavedState();
  initTheme();
  initEventListeners();
  updateAPIKeyUI();
  
  if (appState.currentPlan) {
    showState('results');
    renderMealPlan();
  } else {
    showState('empty');
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}

// --- Theme Management ---
function initTheme() {
  if (appState.theme === 'dark' || 
      (!appState.theme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
    DOM.html.classList.add('dark');
    DOM.themeIcon.innerText = 'light_mode';
    appState.theme = 'dark';
  } else {
    DOM.html.classList.remove('dark');
    DOM.themeIcon.innerText = 'dark_mode';
    appState.theme = 'light';
  }
}

function toggleTheme() {
  if (DOM.html.classList.contains('dark')) {
    DOM.html.classList.remove('dark');
    DOM.themeIcon.innerText = 'dark_mode';
    appState.theme = 'light';
  } else {
    DOM.html.classList.add('dark');
    DOM.themeIcon.innerText = 'light_mode';
    appState.theme = 'dark';
  }
  saveStateToLocalStorage();
}

// --- Local Storage Management ---
function loadSavedState() {
  const savedApiKey = localStorage.getItem('gemini_api_key');
  if (savedApiKey) {
    appState.apiKey = savedApiKey;
  }
  
  const savedModel = localStorage.getItem('selected_gemini_model');
  if (savedModel) {
    appState.selectedModel = savedModel;
  }
  
  const savedTheme = localStorage.getItem('app_theme');
  if (savedTheme) {
    appState.theme = savedTheme;
  }
  
  const savedPlan = localStorage.getItem('current_meal_plan');
  if (savedPlan) {
    try {
      appState.currentPlan = JSON.parse(savedPlan);
    } catch (e) {
      console.error('Failed to parse saved meal plan', e);
    }
  }
  
  const savedInputs = localStorage.getItem('user_inputs');
  if (savedInputs) {
    try {
      appState.userInputs = JSON.parse(savedInputs);
      // Pre-fill form fields
      DOM.inputBudget.value = appState.userInputs.budget;
      DOM.inputPeople.value = appState.userInputs.people;
      DOM.inputCuisine.value = appState.userInputs.cuisine;
      DOM.inputIngredients.value = appState.userInputs.availableIngredients;
      DOM.inputAllergies.value = appState.userInputs.allergies;
      
      // Set time radio button
      const timeRadio = document.querySelector(`input[name="time"][value="${appState.userInputs.time}"]`);
      if (timeRadio) timeRadio.checked = true;
      
      // Set diet radio button
      const dietRadio = document.querySelector(`input[name="diet"][value="${appState.userInputs.diet}"]`);
      if (dietRadio) dietRadio.checked = true;
      
      // Set skill radio button
      const skillRadio = document.querySelector(`input[name="skill"][value="${appState.userInputs.skill}"]`);
      if (skillRadio) skillRadio.checked = true;
    } catch (e) {
      console.error('Failed to parse saved inputs', e);
    }
  }

  const savedGroceries = localStorage.getItem('grocery_checked_state');
  if (savedGroceries) {
    try {
      appState.groceryCheckedState = JSON.parse(savedGroceries);
    } catch (e) {
      console.error('Failed to parse saved grocery checked state', e);
    }
  }
}

function saveStateToLocalStorage() {
  localStorage.setItem('app_theme', appState.theme);
  if (appState.selectedModel) {
    localStorage.setItem('selected_gemini_model', appState.selectedModel);
  } else {
    localStorage.removeItem('selected_gemini_model');
  }
  if (appState.currentPlan) {
    localStorage.setItem('current_meal_plan', JSON.stringify(appState.currentPlan));
  } else {
    localStorage.removeItem('current_meal_plan');
  }
  localStorage.setItem('user_inputs', JSON.stringify(appState.userInputs));
  localStorage.setItem('grocery_checked_state', JSON.stringify(appState.groceryCheckedState));
}

// --- API Key Management ---
function updateAPIKeyUI() {
  if (appState.apiKey) {
    DOM.apiStatusDot.classList.remove('bg-rose-500');
    DOM.apiStatusDot.classList.add('bg-emerald-500');
    DOM.apiWarningBanner.classList.add('hidden');
    DOM.inputApiKey.value = appState.apiKey;
  } else {
    DOM.apiStatusDot.classList.remove('bg-emerald-500');
    DOM.apiStatusDot.classList.add('bg-rose-500');
    DOM.apiWarningBanner.classList.remove('hidden');
    DOM.inputApiKey.value = '';
  }
}

function saveApiKey() {
  const key = DOM.inputApiKey.value.trim();
  if (key) {
    appState.apiKey = key;
    localStorage.setItem('gemini_api_key', key);
    updateAPIKeyUI();
    closeModal();
  } else {
    alert('Please enter a valid API Key.');
  }
}

function clearApiKey() {
  appState.apiKey = '';
  localStorage.removeItem('gemini_api_key');
  updateAPIKeyUI();
  closeModal();
}

function openModal() {
  DOM.settingsModal.classList.remove('hidden');
  DOM.settingsModal.classList.add('flex');
}

function closeModal() {
  DOM.settingsModal.classList.add('hidden');
  DOM.settingsModal.classList.remove('flex');
}

// --- UI Navigation ---
function showState(state) {
  DOM.stateEmpty.classList.add('hidden');
  DOM.stateLoading.classList.add('hidden');
  DOM.stateError.classList.add('hidden');
  DOM.stateResults.classList.add('hidden');
  
  if (state === 'empty') DOM.stateEmpty.classList.remove('hidden');
  else if (state === 'loading') DOM.stateLoading.classList.remove('hidden');
  else if (state === 'error') DOM.stateError.classList.remove('hidden');
  else if (state === 'results') DOM.stateResults.classList.remove('hidden');
}

// --- Form Handlers ---
function incrementPeople() {
  let val = parseInt(DOM.inputPeople.value, 10) || 1;
  if (val < 20) {
    DOM.inputPeople.value = val + 1;
  }
}

function decrementPeople() {
  let val = parseInt(DOM.inputPeople.value, 10) || 1;
  if (val > 1) {
    DOM.inputPeople.value = val - 1;
  }
}

// --- Loading Text Rotation ---
let loadingInterval = null;
const loadingTips = [
  "Consulting Chef Gemini...",
  "Slicing vegetables and sorting grains...",
  "Calculating nutritional values...",
  "Checking local grocery market rates...",
  "Matching recipes for your cuisine preference...",
  "Fitting meals into your budget constraints...",
  "Ensuring plans are allergy-safe..."
];

function startLoadingAnimation() {
  let index = 0;
  DOM.loadingStatusText.innerText = loadingTips[0];
  showState('loading');
  
  loadingInterval = setInterval(() => {
    index = (index + 1) % loadingTips.length;
    DOM.loadingStatusText.innerText = loadingTips[index];
  }, 2200);
}

function stopLoadingAnimation() {
  if (loadingInterval) {
    clearInterval(loadingInterval);
    loadingInterval = null;
  }
}

// --- Form Validation & Submission ---
function handleSubmit(e) {
  e.preventDefault();
  
  if (!appState.apiKey) {
    openModal();
    return;
  }
  
  const budget = parseInt(DOM.inputBudget.value, 10);
  const people = parseInt(DOM.inputPeople.value, 10);
  const cuisine = DOM.inputCuisine.value.trim();
  
  if (isNaN(budget) || budget < 50) {
    alert("Please enter a valid budget of ₹50 or more.");
    DOM.inputBudget.focus();
    return;
  }
  if (isNaN(people) || people < 1) {
    alert("Please specify a valid number of people (at least 1).");
    DOM.inputPeople.focus();
    return;
  }
  if (!cuisine) {
    alert("Please enter your preferred cuisine.");
    DOM.inputCuisine.focus();
    return;
  }
  
  // Read form inputs
  const time = document.querySelector('input[name="time"]:checked').value;
  const diet = document.querySelector('input[name="diet"]:checked').value;
  const skill = document.querySelector('input[name="skill"]:checked').value;
  const availableIngredients = DOM.inputIngredients.value.trim();
  const allergies = DOM.inputAllergies.value.trim();
  
  appState.userInputs = {
    budget,
    people,
    time,
    diet,
    skill,
    cuisine,
    availableIngredients,
    allergies
  };
  
  generateMealPlan();
}

// --- Gemini Prompt Engineering & API Call ---
async function generateMealPlan() {
  startLoadingAnimation();
  
  const prompt = `You are a professional dietitian, master chef, and budget specialist. Generate a daily cooking plan based on the following user inputs:
- Budget: ₹${appState.userInputs.budget}
- Number of people: ${appState.userInputs.people}
- Cooking time available: ${appState.userInputs.time} minutes
- Cooking skill level: ${appState.userInputs.skill}
- Diet: ${appState.userInputs.diet}
- Preferred cuisine: ${appState.userInputs.cuisine}
- Ingredients already available: ${appState.userInputs.availableIngredients || 'None specified'}
- Allergies / Avoid: ${appState.userInputs.allergies || 'None'}

You MUST return a JSON response matching this EXACT schema:
{
  "breakfast": {
    "dishName": "Dish name",
    "prepTime": "Prep time (e.g. 20 mins)",
    "ingredients": ["Ingredient 1 with quantity", "Ingredient 2 with quantity"],
    "steps": ["Step 1 description", "Step 2 description"],
    "calories": 350
  },
  "lunch": {
    "dishName": "Dish name",
    "prepTime": "Prep time (e.g. 35 mins)",
    "ingredients": ["Ingredient 1 with quantity"],
    "steps": ["Step 1 description"],
    "calories": 520
  },
  "dinner": {
    "dishName": "Dish name",
    "prepTime": "Prep time (e.g. 25 mins)",
    "ingredients": ["Ingredient 1 with quantity"],
    "steps": ["Step 1 description"],
    "calories": 420
  },
  "groceryList": {
    "vegetables": [{"item": "Item name", "quantity": "Quantity details"}],
    "fruits": [{"item": "Item name", "quantity": "Quantity details"}],
    "dairy": [{"item": "Item name", "quantity": "Quantity details"}],
    "grains": [{"item": "Item name", "quantity": "Quantity details"}],
    "protein": [{"item": "Item name", "quantity": "Quantity details"}],
    "spices": [{"item": "Item name", "quantity": "Quantity details"}],
    "other": [{"item": "Item name", "quantity": "Quantity details"}]
  },
  "substitutions": [
    {"original": "Original ingredient", "substitute": "Substitute ingredient", "reason": "Why swap"}
  ],
  "budgetAnalysis": {
    "estimatedCost": 450,
    "userBudget": ${appState.userInputs.budget},
    "difference": 50,
    "status": "Within Budget",
    "cheaperSubstitutions": [],
    "newEstimatedCost": 450
  }
}

Important Rules:
1. All ingredients for all 3 meals must be present in the groceryList under appropriate categories, UNLESS they are in the "Ingredients already available" list provided by the user.
2. The budget analysis must be realistic. Calculate the total cost for all groceries in Indian Rupees (₹). If the estimatedCost is greater than the user's budget, the status must be "Over Budget".
3. If the status is "Over Budget", you MUST populate "cheaperSubstitutions" with practical suggestions to lower the cost (e.g. substitute paneer with tofu or potatoes, premium rice with regular rice, etc.) and specify the estimated savings for each swap. Also, calculate the "newEstimatedCost" which is estimatedCost minus the savings.
4. If "Within Budget", status is "Within Budget", "cheaperSubstitutions" should be empty, and "newEstimatedCost" should be equal to "estimatedCost".
5. Ensure all meals fit the cuisine preference and diet guidelines. Do not include ingredients the user is allergic to. Keep steps simple and suitable for the selected skill level.`;

  try {
    const rawResult = await callGeminiAPI(prompt);
    
    // Parse and Validate JSON
    const parsedData = parseAndValidateJSON(rawResult);
    if (!parsedData) {
      throw new Error("Invalid response format received from Gemini AI.");
    }
    
    appState.currentPlan = parsedData;
    appState.groceryCheckedState = {}; // Reset grocery ticks
    saveStateToLocalStorage();
    renderMealPlan();
    showState('results');
  } catch (error) {
    console.error("Gemini API Error:", error);
    DOM.errorMessageText.innerText = error.message || "Failed to generate plan. Please verify your API Key and network connection.";
    showState('error');
  } finally {
    stopLoadingAnimation();
  }
}

// A list of currently supported Google GenAI models to try in order of preference
const MODEL_CANDIDATES = [
  'gemini-2.5-flash',
  'gemini-2.0-flash',
  'gemini-2.5-pro'
];

// --- Gemini Fetch Service ---
async function callGeminiAPI(promptText) {
  let modelToUse = appState.selectedModel || MODEL_CANDIDATES[0];
  let lastError = null;
  
  // Arrange candidates trying the currently selected model first
  const modelsToTry = [
    modelToUse,
    ...MODEL_CANDIDATES.filter(m => m !== modelToUse)
  ];
  
  for (const model of modelsToTry) {
    try {
      console.log(`Attempting generation with Gemini model: ${model}`);
      const result = await executeGeneration(promptText, model);
      // Persist the working model
      appState.selectedModel = model;
      saveStateToLocalStorage();
      return result;
    } catch (err) {
      console.warn(`Model ${model} failed to generate content:`, err);
      lastError = err;
      
      // Check if it's a model availability/not found error
      const isAvailabilityError = 
        err.message.includes('404') || 
        err.message.toLowerCase().includes('not found') || 
        err.message.toLowerCase().includes('not supported') ||
        err.message.toLowerCase().includes('methodnotallowed') ||
        err.message.toLowerCase().includes('invalid');
      
      if (!isAvailabilityError) {
        throw err;
      }
    }
  }
  
  throw new Error(`All Gemini models failed. Last error: ${lastError?.message}`);
}

async function executeGeneration(promptText, model) {
  // Use the Gemini REST API directly via fetch (works on file:// and any static host)
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${appState.apiKey}`;

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: promptText }] }],
      generationConfig: { responseMimeType: 'application/json' }
    })
  });

  if (!response.ok) {
    let errMsg = response.statusText;
    try {
      const errData = await response.json();
      errMsg = errData?.error?.message || errMsg;
    } catch (_) {}
    throw new Error(`Gemini API Error (${response.status}): ${errMsg}`);
  }

  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error('Empty response received from Gemini.');

  return text.trim();
}

function parseAndValidateJSON(jsonString) {
  try {
    const parsed = JSON.parse(jsonString);
    
    // Validate core structure keys
    const requiredKeys = ['breakfast', 'lunch', 'dinner', 'groceryList', 'substitutions', 'budgetAnalysis'];
    for (const key of requiredKeys) {
      if (!parsed.hasOwnProperty(key)) return null;
    }
    
    // Validate meal subkeys
    const mealKeys = ['dishName', 'prepTime', 'ingredients', 'steps', 'calories'];
    for (const m of ['breakfast', 'lunch', 'dinner']) {
      for (const k of mealKeys) {
        if (!parsed[m].hasOwnProperty(k)) return null;
      }
    }
    
    return parsed;
  } catch (e) {
    console.error("JSON parsing/validation failed:", e, jsonString);
    return null;
  }
}

// --- Meal Regeneration Flow ---
async function regenerateMeal(mealType) {
  const btn = DOM[`btnRegen${mealType.charAt(0).toUpperCase() + mealType.slice(1)}`];
  if (!btn) return;
  
  // Visual Loading indicators on the button and card
  const originalHtml = btn.innerHTML;
  btn.innerHTML = `<span class="material-symbols-outlined text-lg animate-spin">progress_activity</span>`;
  btn.disabled = true;
  
  const prompt = `You are a professional chef. The user wants to replace ONLY the "${mealType}" meal in their current meal plan.
Original User Constraints:
- Budget: ₹${appState.userInputs.budget}
- Number of people: ${appState.userInputs.people}
- Cooking time available: ${appState.userInputs.time} minutes
- Skill: ${appState.userInputs.skill}
- Diet: ${appState.userInputs.diet}
- Preferred cuisine: ${appState.userInputs.cuisine}
- Available Ingredients: ${appState.userInputs.availableIngredients || 'None'}
- Allergies / Avoidance: ${appState.userInputs.allergies || 'None'}

Current Plan:
${JSON.stringify(appState.currentPlan)}

Please generate a brand-new, delicious alternative for the "${mealType}" dish.
You MUST update the "${mealType}" section (dishName, prepTime, ingredients, steps, calories).
You MUST also recalculate and update the overall 'groceryList', 'substitutions', and 'budgetAnalysis' (estimatedCost, userBudget, difference, status, cheaperSubstitutions, newEstimatedCost) dynamically so that they stay perfectly in sync with the new meal.

Return the entire updated daily plan matching the exact JSON schema.`;

  try {
    const rawResult = await callGeminiAPI(prompt);
    const parsedData = parseAndValidateJSON(rawResult);
    if (!parsedData) {
      throw new Error("Received an invalid response format while regenerating the meal.");
    }
    
    // Preserve checklist status for groceries that remain in the list
    const oldChecked = { ...appState.groceryCheckedState };
    appState.currentPlan = parsedData;
    appState.groceryCheckedState = {};
    
    // Match checked state by category and item name
    Object.keys(parsedData.groceryList).forEach(cat => {
      parsedData.groceryList[cat].forEach(newItem => {
        const key = `${cat}-${newItem.item.toLowerCase()}`;
        if (oldChecked[key]) {
          appState.groceryCheckedState[key] = true;
        }
      });
    });
    
    saveStateToLocalStorage();
    renderMealPlan();
  } catch (error) {
    console.error(`Failed to regenerate ${mealType}:`, error);
    alert(error.message || `Could not regenerate ${mealType}. Please try again.`);
  } finally {
    btn.innerHTML = originalHtml;
    btn.disabled = false;
  }
}

// --- Render Meal Plan Data to DOM ---
function renderMealPlan() {
  const plan = appState.currentPlan;
  if (!plan) return;
  
  // Render Breakfast
  DOM.breakfastTitle.innerText = plan.breakfast.dishName;
  DOM.breakfastTime.innerText = plan.breakfast.prepTime;
  DOM.breakfastCalories.innerText = `${plan.breakfast.calories} kcal`;
  renderList(DOM.breakfastIngredients, plan.breakfast.ingredients, 'bullet');
  renderList(DOM.breakfastSteps, plan.breakfast.steps, 'numbered', 'breakfast');

  // Render Lunch
  DOM.lunchTitle.innerText = plan.lunch.dishName;
  DOM.lunchTime.innerText = plan.lunch.prepTime;
  DOM.lunchCalories.innerText = `${plan.lunch.calories} kcal`;
  renderList(DOM.lunchIngredients, plan.lunch.ingredients, 'bullet');
  renderList(DOM.lunchSteps, plan.lunch.steps, 'numbered', 'lunch');

  // Render Dinner
  DOM.dinnerTitle.innerText = plan.dinner.dishName;
  DOM.dinnerTime.innerText = plan.dinner.prepTime;
  DOM.dinnerCalories.innerText = `${plan.dinner.calories} kcal`;
  renderList(DOM.dinnerIngredients, plan.dinner.ingredients, 'bullet');
  renderList(DOM.dinnerSteps, plan.dinner.steps, 'numbered', 'dinner');
  
  // Render Groceries
  renderGroceries(plan.groceryList);
  
  // Render Substitutions
  renderSubstitutions(plan.substitutions);
  
  // Render Budget Analysis
  renderBudgetAnalysis(plan.budgetAnalysis);
}

// Helper to render lists
function renderList(container, items, type, mealKey = '') {
  container.innerHTML = '';
  if (!items || items.length === 0) {
    container.innerHTML = `<li class="text-slate-400 italic">No items required.</li>`;
    return;
  }
  
  items.forEach((item, index) => {
    const li = document.createElement('li');
    if (type === 'bullet') {
      li.className = 'py-0.5 leading-relaxed';
      li.innerText = item;
    } else if (type === 'numbered') {
      li.className = 'flex gap-3 items-start py-1 group';
      
      // Step checkbox indicator to allow checking off cooking steps
      const stepId = `step-${mealKey}-${index}`;
      const isChecked = appState.groceryCheckedState[stepId] || false;
      
      li.innerHTML = `
        <label class="flex items-start gap-3 cursor-pointer select-none">
          <input type="checkbox" id="${stepId}" ${isChecked ? 'checked' : ''} class="step-checkbox mt-1 w-4 h-4 rounded-md border-slate-300 text-indigo-650 focus:ring-indigo-500 shrink-0">
          <span class="step-text text-slate-650 dark:text-slate-350 leading-relaxed ${isChecked ? 'line-through opacity-50' : ''}">
            <strong class="text-slate-800 dark:text-slate-200">Step ${index + 1}:</strong> ${item}
          </span>
        </label>
      `;
      
      const checkbox = li.querySelector('input');
      checkbox.addEventListener('change', (e) => {
        const textSpan = li.querySelector('.step-text');
        if (e.target.checked) {
          textSpan.classList.add('line-through', 'opacity-50');
          appState.groceryCheckedState[stepId] = true;
        } else {
          textSpan.classList.remove('line-through', 'opacity-50');
          appState.groceryCheckedState[stepId] = false;
        }
        saveStateToLocalStorage();
      });
    }
    container.appendChild(li);
  });
}

// Helper to render grocery checklist
function renderGroceries(groceries) {
  DOM.groceryCategories.innerHTML = '';
  
  const categoryTitles = {
    vegetables: 'Vegetables',
    fruits: 'Fruits',
    dairy: 'Dairy',
    grains: 'Grains & Pasta',
    protein: 'Protein & Meats',
    spices: 'Spices & Herbs',
    other: 'Other'
  };
  
  Object.keys(groceries).forEach(category => {
    const list = groceries[category];
    if (!list || list.length === 0) return;
    
    const catCard = document.createElement('div');
    catCard.className = 'border-t border-slate-100 dark:border-slate-800 pt-4 first:border-0 first:pt-0 print-card';
    
    const h5 = document.createElement('h5');
    h5.className = 'text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2.5';
    h5.innerText = categoryTitles[category] || category;
    catCard.appendChild(h5);
    
    const ul = document.createElement('ul');
    ul.className = 'space-y-2';
    
    list.forEach((groceryItem, idx) => {
      const itemKey = `${category}-${groceryItem.item.toLowerCase()}`;
      const isChecked = appState.groceryCheckedState[itemKey] || false;
      
      const li = document.createElement('li');
      li.className = 'flex items-center gap-3 py-0.5 text-sm select-none';
      li.innerHTML = `
        <label class="flex items-center gap-3 cursor-pointer w-full">
          <input type="checkbox" ${isChecked ? 'checked' : ''} class="grocery-checkbox w-4.5 h-4.5 rounded-lg border-slate-300 dark:border-slate-700 text-indigo-600 focus:ring-indigo-500 focus:ring-offset-0 shrink-0">
          <span class="grocery-name text-slate-750 dark:text-slate-300 ${isChecked ? 'line-through opacity-50' : ''}">
            ${groceryItem.item} <span class="text-xs text-slate-400 dark:text-slate-500 font-medium">(${groceryItem.quantity})</span>
          </span>
        </label>
      `;
      
      const checkbox = li.querySelector('input');
      checkbox.addEventListener('change', (e) => {
        const textSpan = li.querySelector('.grocery-name');
        if (e.target.checked) {
          textSpan.classList.add('line-through', 'opacity-50');
          appState.groceryCheckedState[itemKey] = true;
        } else {
          textSpan.classList.remove('line-through', 'opacity-50');
          appState.groceryCheckedState[itemKey] = false;
        }
        saveStateToLocalStorage();
      });
      
      ul.appendChild(li);
    });
    
    catCard.appendChild(ul);
    DOM.groceryCategories.appendChild(catCard);
  });
}

// Helper to render substitutions
function renderSubstitutions(subs) {
  DOM.substitutionsList.innerHTML = '';
  if (!subs || subs.length === 0) {
    DOM.substitutionsList.innerHTML = `
      <div class="md:col-span-2 text-center py-4 bg-slate-50 dark:bg-slate-850 rounded-2xl border border-slate-100 dark:border-slate-800 text-slate-400 text-sm italic">
        No modifications needed. Ingredients are fully standard and available.
      </div>
    `;
    return;
  }
  
  subs.forEach(s => {
    const card = document.createElement('div');
    card.className = 'bg-slate-50 dark:bg-slate-850 border border-slate-100 dark:border-slate-800 rounded-2xl p-4 flex gap-3.5 items-start';
    card.innerHTML = `
      <div class="w-8 h-8 rounded-lg bg-emerald-100 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
        <span class="material-symbols-outlined text-base">swap_horiz</span>
      </div>
      <div>
        <div class="flex items-center gap-1.5 flex-wrap">
          <span class="font-semibold text-slate-800 dark:text-slate-200 text-sm line-through decoration-slate-400">${s.original}</span>
          <span class="material-symbols-outlined text-sm text-slate-400">arrow_right_alt</span>
          <span class="font-bold text-emerald-600 dark:text-emerald-400 text-sm">${s.substitute}</span>
        </div>
        <p class="text-xs text-slate-500 dark:text-slate-450 mt-1 leading-relaxed">${s.reason}</p>
      </div>
    `;
    DOM.substitutionsList.appendChild(card);
  });
}

// Helper to render budget feasibility analysis
function renderBudgetAnalysis(budget) {
  DOM.budgetUser.innerText = budget.userBudget;
  DOM.budgetEstimated.innerText = budget.estimatedCost;
  
  // Clean classes
  DOM.budgetStatusCard.className = 'p-5 rounded-2xl border flex flex-col justify-center';
  DOM.budgetStatusIcon.className = 'material-symbols-outlined font-bold text-2xl';
  
  if (budget.status === 'Within Budget') {
    // Within Budget styling
    DOM.budgetStatusCard.classList.add('bg-emerald-50', 'dark:bg-emerald-950/20', 'border-emerald-200', 'dark:border-emerald-900', 'text-emerald-700', 'dark:text-emerald-400');
    DOM.budgetStatusIcon.innerText = 'check_circle';
    DOM.budgetStatusText.innerText = 'Within Budget';
    
    DOM.budgetRecBox.classList.add('hidden');
    DOM.budgetOkBox.classList.remove('hidden');
  } else {
    // Over Budget styling
    DOM.budgetStatusCard.classList.add('bg-rose-50', 'dark:bg-rose-950/20', 'border-rose-200', 'dark:border-rose-900', 'text-rose-600', 'dark:text-rose-455');
    DOM.budgetStatusIcon.innerText = 'warning';
    DOM.budgetStatusText.innerText = 'Over Budget';
    
    // Fill in cheap recommendations
    DOM.budgetLimitRem.innerText = budget.userBudget;
    DOM.budgetNewTotal.innerText = budget.newEstimatedCost;
    
    DOM.budgetCheaperSubsList.innerHTML = '';
    if (budget.cheaperSubstitutions && budget.cheaperSubstitutions.length > 0) {
      budget.cheaperSubstitutions.forEach(s => {
        const li = document.createElement('li');
        li.className = 'flex items-center gap-2 py-0.5';
        li.innerHTML = `
          <span class="material-symbols-outlined text-amber-600 text-sm shrink-0">trending_flat</span>
          <span>Swap <strong class="underline">${s.original}</strong> for <strong>${s.substitute}</strong> (Saves ~₹${s.estimatedSavings})</span>
        `;
        DOM.budgetCheaperSubsList.appendChild(li);
      });
    } else {
      DOM.budgetCheaperSubsList.innerHTML = `<li class="italic text-slate-400">Reduce quantities of premium vegetables/oils to save cost.</li>`;
    }
    
    DOM.budgetOkBox.classList.add('hidden');
    DOM.budgetRecBox.classList.remove('hidden');
  }
}

// --- Copy Grocery List ---
function copyGroceryListToClipboard() {
  const plan = appState.currentPlan;
  if (!plan) return;
  
  let formattedText = `Cooking To-Do - Daily Grocery List\n`;
  formattedText += `Generated: ${new Date().toLocaleDateString()}\n\n`;
  
  const categoryTitles = {
    vegetables: 'Vegetables',
    fruits: 'Fruits',
    dairy: 'Dairy',
    grains: 'Grains & Pasta',
    protein: 'Protein & Meats',
    spices: 'Spices & Herbs',
    other: 'Other'
  };
  
  Object.keys(plan.groceryList).forEach(category => {
    const list = plan.groceryList[category];
    if (list && list.length > 0) {
      formattedText += `[${categoryTitles[category] || category}]\n`;
      list.forEach(item => {
        const itemKey = `${category}-${item.item.toLowerCase()}`;
        const checkboxState = appState.groceryCheckedState[itemKey] ? '[x]' : '[ ]';
        formattedText += `${checkboxState} ${item.item} (${item.quantity})\n`;
      });
      formattedText += `\n`;
    }
  });
  
  formattedText += `Budget Analysis:\n`;
  formattedText += `- Estimated cost: ₹${plan.budgetAnalysis.estimatedCost}\n`;
  formattedText += `- Status: ${plan.budgetAnalysis.status}\n`;
  if (plan.budgetAnalysis.status === 'Over Budget') {
    formattedText += `- Revised cost (after swaps): ₹${plan.budgetAnalysis.newEstimatedCost}\n`;
  }
  
  navigator.clipboard.writeText(formattedText).then(() => {
    // Show copy checkmark feedback
    DOM.copyIcon.innerText = 'check';
    DOM.copyText.innerText = 'Copied!';
    
    setTimeout(() => {
      DOM.copyIcon.innerText = 'content_copy';
      DOM.copyText.innerText = 'Copy List';
    }, 2000);
  }).catch(err => {
    console.error('Failed to copy to clipboard', err);
    alert('Failed to copy grocery list to clipboard.');
  });
}

// --- Event Listeners Setup ---
function initEventListeners() {
  // Theme Toggle
  DOM.btnThemeToggle.addEventListener('click', toggleTheme);
  
  // API Key Settings Modal
  DOM.btnOpenSettings.addEventListener('click', openModal);
  DOM.btnCloseSettings.addEventListener('click', closeModal);
  DOM.btnConfigureKey.addEventListener('click', openModal);
  
  DOM.btnSaveKey.addEventListener('click', saveApiKey);
  DOM.btnClearKey.addEventListener('click', clearApiKey);
  
  // Close modal when clicking outside contents
  DOM.settingsModal.addEventListener('click', (e) => {
    if (e.target === DOM.settingsModal) closeModal();
  });
  
  // Form decrement/increment buttons for People
  DOM.btnPeopleDec.addEventListener('click', decrementPeople);
  DOM.btnPeopleInc.addEventListener('click', incrementPeople);
  
  // Form submission
  DOM.form.addEventListener('submit', handleSubmit);
  
  // Retry action
  DOM.btnRetry.addEventListener('click', generateMealPlan);
  
  // Individual meal regenerations
  DOM.btnRegenBreakfast.addEventListener('click', () => regenerateMeal('breakfast'));
  DOM.btnRegenLunch.addEventListener('click', () => regenerateMeal('lunch'));
  DOM.btnRegenDinner.addEventListener('click', () => regenerateMeal('dinner'));
  
  // Copy grocery list
  DOM.btnCopyGrocery.addEventListener('click', copyGroceryListToClipboard);
  
  // Print plan
  DOM.btnPrint.addEventListener('click', () => window.print());
}
