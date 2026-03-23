# boutique-dashboard

Frontend React — Dashboard de gestion commerciale boutique  
**Stack** : React 18 · Vite · React Router · React Query · Recharts

---

## Installation

```bash
cd boutique-dashboard
npm install
cp .env.example .env
```

**.env**
```
VITE_API_URL=http://localhost:3001/api
```

---

## Démarrage

```bash
npm run dev
# → http://localhost:5173
```

> Le frontend proxifie `/api` vers le backend (port 3001) via Vite.  
> Le flag `MOCK_MODE = true` dans `src/api/index.js` permet de naviguer sans backend.

---

## Comptes de démo

| Email                  | Mot de passe | Rôle    |
|------------------------|--------------|---------|
| gerant@boutique.cm     | demo1234     | gérant  |
| vendeur@boutique.cm    | demo1234     | vendeur |

---

## Structure

```
src/
├── api/
│   └── index.js          ← Axios + mock data + toutes les fonctions API
├── components/
│   ├── Icons.jsx          ← Icônes SVG inline (pas de lib externe)
│   ├── KpiCard.jsx        ← Carte indicateur avec delta
│   ├── Modal.jsx          ← Fenêtre modale réutilisable
│   ├── Sidebar.jsx        ← Navigation latérale
│   ├── TopBar.jsx         ← Barre supérieure
│   └── AlertesBanner.jsx  ← Bandeau alertes stock
├── context/
│   └── AuthContext.jsx    ← JWT auth state
├── layouts/
│   └── Layout.jsx         ← Sidebar + TopBar + page body
├── pages/
│   ├── Login.jsx          ← Page de connexion
│   ├── Dashboard.jsx      ← Vue d'ensemble KPI + graphiques
│   ├── Ventes.jsx         ← Liste + saisie des ventes
│   ├── Achats.jsx         ← Commandes fournisseurs + fournisseurs
│   └── Stock.jsx          ← Articles + alertes + réappro
├── utils/index.js         ← Formatage, helpers
├── App.jsx                ← Router + routes protégées
├── main.jsx               ← Point d'entrée React
└── index.css              ← Design system complet (variables CSS)
```

---

## Build production

```bash
npm run build
# → dist/
```
