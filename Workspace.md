# Delhi Metro Workspace — All Files & Download Options

Here is the complete list of files in your workspace. To download or copy any file, select it in the **right-hand editor panel** and click the **Download** or **Copy** icon in the top-right corner of the editor.

| File | Type | Purpose |
| :--- | :--- | :--- |
| **`App.jsx`** | React + Tailwind | **Main React application** (frosted `StationPicker`, DMRC logo, Google Maps–style Layers picker, live simulated trains & buses, **Share Live** + **Partner Simulation**, and responsive mobile bottom-sheet drawer). |
| **`index.html`** | Standalone HTML | Single-file HTML/CSS/JS version with DMRC favicon, full SEO meta tags, Delhi geo-tags, JSON-LD structured data, and glassmorphism zoom controls. |
| **`deploy_guide.md`** | Markdown Guide | Step-by-step **GitHub Pages** deployment guide for your React (`App.jsx`) app using Vite + GitHub Actions. |
| **`release_summary.md`** | Markdown Checklist | Final preview and pre-launch checklist covering both `App.jsx` and `index.html`. |

---

## Quick Download & Zip (Optional)

Once you download `App.jsx` (and any other files you want) into a local folder named `delhi-metro`, you can bundle them into a `.zip` anytime:

* **Windows (PowerShell):**

  ```powershell
  Compress-Archive -Path .\delhi-metro\* -DestinationPath .\delhi-metro.zip
  ```
* **Mac / Linux:**

  ```bash
  zip -r delhi-metro.zip delhi-metro -x "delhi-metro/node_modules/*" "delhi-metro/dist/*"
  ```