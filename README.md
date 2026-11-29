# DataLens AI — Frontend

> React 18 / Vite / TypeScript / Tailwind CSS frontend for the DataLens AI analytics platform.

Deployed on **Netlify** | Backend API on **Render**

---

## 🚀 Quick Start (Local)

```bash
npm install
npm run dev
# Open http://localhost:5173
```

The backend must be running at `http://localhost:8000`.  
See the [backend repo](https://github.com/keshavirajput30/data_backend) for setup.

---

## 🌐 Production Deploy (Netlify)

This project is configured for one-click Netlify deployment via [`netlify.toml`](netlify.toml).

### Steps
1. Push this repository to GitHub.
2. Go to [netlify.com](https://netlify.com) → **Add new site → Import from Git**.
3. Select this repository.
4. Build settings are auto-detected from `netlify.toml`:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
5. Set environment variable in Netlify dashboard:
   - `VITE_API_URL` → your Render backend URL (e.g. `https://datalens-ai-backend.onrender.com`)
6. Click **Deploy site**.

---

## 🔧 Environment Variables

| Variable | Purpose | Example |
|---|---|---|
| `VITE_API_URL` | Backend API base URL | `https://datalens-ai-backend.onrender.com` |

Set in Netlify dashboard under **Site settings → Environment variables**.

---

## 📦 Stack

- React 18 + TypeScript
- Vite 8
- Tailwind CSS
- Recharts
- Axios
- React Router
- Lucide React
