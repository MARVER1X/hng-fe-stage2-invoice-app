# HNG Stage 2 Frontend — Invoice Management Application

A pixel-perfect, fully responsive full-stack Invoice Management Application built with React. Submitted as part of the HNG Internship i14 Frontend track Stage 2 task.

---

## 🔗 Live Demo

[View Live on Vercel](https://your-vercel-demo-link-goes-here.vercel.app) *(Link to be updated after deployment)*

---

## 📸 Preview

> A comprehensive invoice management dashboard featuring full CRUD operations, draft-to-paid payment flows, rigorous form validations, and a robust Light/Dark mode toggle. Designed for perfect fidelity against the provided Figma specifications.

---

## ✅ Core Features

- **Full CRUD Operations** — Create new invoices, read full details, update existing drafts, and delete records with a stylized confirmation modal.
- **Draft & Payment Flow** — Save pending invoices as drafts, seamlessly transition them to "Pending" upon sending, and mark them as "Paid".
- **Dynamic Status Filtering** — An intuitive dropdown filter allows users to seamlessly filter by Draft, Pending, and Paid statuses.
- **Strict Form Validations** — Blocks submission of empty fields, requires valid email formats, enforces positive quantities/prices, and guarantees at least one item per invoice. 
- **Light & Dark Mode** — Global theme toggle fully persisted in LocalStorage. Custom scrollbars and refined background transitions ensure high-contrast readability (WCAG AA).
- **Fully Responsive** — Implements an advanced, mobile-first CSS Grid layout ensuring flawless scaling across Mobile (320px+), Tablet (768px+), and Desktop (1024px+).
- **Persistent Data** — Form data, invoice lists, and active themes are meticulously synced and saved.

---

## ♿ Accessibility Expectations Met

- **Semantic HTML** — Uses robust underlying structures including `<main>`, `<header>`, `<article>`, and `<button>`.
- **Form Links** — All fields are perfectly mapped using `<label htmlFor="...">`.
- **Keyboard Navigation** — Modals trap focus appropriately and cleanly exit upon pressing the `Escape` key.
- **Color Contrast** — Strict adherence to WCAG AA guidelines with specific tokens for both Light and Dark modes.

---

## 🗂️ Architecture & Project Structure

```
├── src
│   ├── components       # Modular React components (InvoiceCard, Form, Modals)
│   ├── assets           # SVGs, icons, and static imagery
│   ├── context          # Global state and ThemeProviders (if applicable)
│   ├── App.jsx          # Primary routing and view state management
│   └── index.css        # Global CSS variables, resets, and responsive grids
├── public               # Public facing assets
└── package.json         # Dependencies and build scripts
```

---

## 🛠️ Built With

- **React (Vite)** — Fast development environment and highly optimized build.
- **Vanilla CSS (Grid & Flexbox)** — Zero external UI libraries. 100% custom styling matching the Figma tokens perfectly.
- **LocalStorage API** — Local, robust data persistence without a database.

---

## 🚀 Running Locally

```bash
git clone https://github.com/MARVER1X/hng-fe-stage2-invoice-app.git
cd hng-fe-stage2-invoice-app

# Install dependencies
npm install

# Start the local development server
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## 👤 Author

**Marvellous**
- GitHub: [@MARVER1X](https://github.com/MARVER1X)

---

*Submitted for HNG Internship i14 — Frontend Stage 2*
