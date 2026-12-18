# Publish Your React Delhi Metro App (`App.jsx`) on GitHub Pages

Since you are focusing on the **React (`App.jsx`)** version, follow these steps to host it for free with HTTPS (required for Live GPS sharing) on **GitHub Pages**.

---

## Step 1: Set Up the Vite + React Project Locally

Open your terminal and run:

```bash
npm create vite@latest delhi-metro -- --template react
cd delhi-metro
npm install
npm install lucide-react
```

1. Replace **`src/App.jsx`** with your **`App.jsx`** code from this workspace.
2. Open **`index.html`** in the project root and add the Tailwind Play CDN inside `<head>` (fastest setup):

   ```html
   <title>Delhi Metro</title>
   <script src="https://cdn.tailwindcss.com"></script>
   ```

   *(Optional: also copy the DMRC favicon `<link rel="icon" ...>` and SEO meta tags from your workspace `index.html` into this `<head>`.)*

---

## Step 2: Configure `vite.config.js` for GitHub Pages

Replace `vite.config.js` with:

```js
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  base: "/delhi-metro/", // Must match your GitHub repository name!
});
```

---

## Step 3: Push to a New GitHub Repository

1. Go to **[github.com/new](https://github.com/new)** and create a **Public** repository named **`delhi-metro`**.
2. In your terminal, inside the `delhi-metro` folder, run:

```bash
git init
git add .
git commit -m "Initial Delhi Metro React app"
git branch -M main
git remote add origin https://github.com/<YOUR_USERNAME>/delhi-metro.git
git push -u origin main
```

---

## Step 4: Add Auto-Deploy GitHub Action

1. In your GitHub repo, go to **Settings → Pages**.
2. Under **Build and deployment → Source**, choose **GitHub Actions**.
3. Create a file in your repo at `.github/workflows/deploy.yml` with this content:

```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: ["main"]

permissions:
  contents: read
  pages: write
  id-token: write

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: npm install
      - run: npm run build
      - uses: actions/upload-pages-artifact@v3
        with:
          path: ./dist

  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4
```

4. Commit and push this file to `main`:

```bash
git add .github/workflows/deploy.yml
git commit -m "Add GitHub Pages deploy workflow"
git push
```

5. Wait \~1–2 minutes. Your **Delhi Metro** React website will be live at: **`https://<YOUR_USERNAME>.github.io/delhi-metro/`**

---

## Final Security Check After Publishing

* In your **CARTO dashboard → API Keys**, restrict your key (`cb1_5s3o_...`) to `https://<YOUR_USERNAME>.github.io/*` so nobody else can reuse it.