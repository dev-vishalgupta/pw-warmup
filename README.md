# Cooking To-Do - AI Meal Planner & Budget Assistant

A beautiful, Google-quality, responsive AI-powered micro-app built for the Google PromptWars challenge. It helps users plan their cooking day by generating personalized breakfast, lunch, and dinner plans alongside categorized grocery lists, ingredient substitutions, and full financial budget analysis.

## Key Features

- **Personalized Planning**: Tailors plans based on budget, count of people, cooking time available, culinary skill level, dietary constraints, preferred cuisines, existing ingredients, and allergies.
- **Structured AI Insights**: Interfaces directly with Google's Gemini API to obtain fully formatted JSON results.
- **Dynamic Checklists**: Interactive ingredient and step checkboxes to easily track cooking prep and grocery shopping progress.
- **Economical Auditing**: Automatically calculates grocery costs in Indian Rupees (₹). If the plan is over-budget, it suggests cost-effective swaps and shows a revised budget estimation.
- **Targeted Regeneration**: Need a different lunch or breakfast? Regenerate individual meal plans independently without resetting the rest of your grocery list or budget.
- **Copy & Print Ready**: Effortlessly copy the checklist formatted as plain text to your clipboard, or print the plan formatted inside clean print layouts.
- **Aesthetic Dark Mode**: Full responsive design supporting Material-inspired styles and smooth light/dark toggles.
- **Local Persistence**: Saves your configuration and latest meal plan locally (`localStorage`) so you don't lose data upon refreshing.

---

## Technical Architecture

The project is built entirely on the client-side as a static web application:

- **HTML5**: Core structure and metadata.
- **Tailwind CSS v3**: Utility-first CSS classes for clean layouts, dark mode, transitions, and material accents.
- **Vanilla JavaScript (ES6)**: State management, checklist handlers, theme toggles, clipboard actions, and Gemini JSON API client integration.
- **Gemini API (`gemini-1.5-flash`)**: High-performance, fast generative model for creating structured cooking schedules.

---

## Setup & API Key Configuration

To call Gemini AI directly from your browser, you need a Google Gemini API Key:

1. Visit [Google AI Studio](https://aistudio.google.com/).
2. Log in with your Google account.
3. Click on **Create API Key**.
4. Copy your generated key.
5. In the **Cooking To-Do** application, click the **Gemini API Key** button in the header (or click **Configure Key** on the callout banner).
6. Paste your key in the dialog and click **Save Key**. The key will save locally inside your browser's secure `localStorage`.

---

## Local Development

Since the application runs entirely on static files, you can run it locally with any simple web server:

### Option A: Python HTTP Server (Recommended)
Open your terminal inside the project directory and run:
```bash
python -m http.server 8000
```
Then navigate to `http://localhost:8000` in your web browser.

### Option B: Node.js static server
If you have Node.js installed, run:
```bash
npx serve .
```
Navigate to the provided port in your browser.

---

## Firebase Hosting Deployment

This project contains a `firebase.json` configuration file, making it directly compatible with Google's Firebase Hosting.

### Prerequisites
Install the Firebase command-line tools globally:
```bash
npm install -g firebase-tools
```

### Deployment Steps
1. **Initialize Firebase** in your project folder (if not done previously):
   ```bash
   firebase login
   firebase init hosting
   ```
   - *Note:* When prompted for the public directory, enter `.` (since `index.html` sits in the root).
   - Answer `No` to configuring as a single-page app (unless you plan to route everything to a single page).
   - Answer `No` to overwriting the existing `index.html`.

2. **Deploy to Hosting**:
   Deploy the application directly to your Firebase URL:
   ```bash
   firebase deploy --only hosting
   ```
   Upon completion, Firebase will display your hosted URL (e.g., `https://your-project-id.web.app`).
