import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: { 'Content-Type': 'application/json' }
})

api.interceptors.request.use(config => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

export const MOCK_MODE = false

const MOCK_DELAY = 400
const mockDelay  = (data) => new Promise(res => setTimeout(() => res(data), MOCK_DELAY))

// ─── Mock data ────────────────────────────────────────────────────────────────

const mockVentes = [
  { id: 1, cree_le: '2025-03-15T08:30:00', montant_total: 15500, mode_reglement: 'especes',      statut: 'validee',  vendeur: 'Alice', client: 'Anonyme',    lignes: 3 },
  { id: 2, cree_le: '2025-03-15T10:15:00', montant_total: 8200,  mode_reglement: 'mobile_money', statut: 'validee',  vendeur: 'Bob',   client: 'M. Kamga',   lignes: 2 },
  { id: 3, cree_le: '2025-03-15T11:40:00', montant_total: 32000, mode_reglement: 'credit',       statut: 'brouillon',vendeur: 'Alice', client: 'Mme Essono', lignes: 5 },
  { id: 4, cree_le: '2025-03-14T14:20:00', montant_total: 5800,  mode_reglement: 'carte',        statut: 'validee',  vendeur: 'Bob',   client: 'Anonyme',    lignes: 1 },
  { id: 5, cree_le: '2025-03-14T16:05:00', montant_total: 22400, mode_reglement: 'especes',      statut: 'brouillon',vendeur: 'Alice', client: 'M. Biya Jr', lignes: 4 },
  { id: 6, cree_le: '2025-03-13T09:10:00', montant_total: 11300, mode_reglement: 'mobile_money', statut: 'annulee',  vendeur: 'Bob',   client: 'Anonyme',    lignes: 2 },
  { id: 7, cree_le: '2025-03-13T13:55:00', montant_total: 44000, mode_reglement: 'credit',       statut: 'validee',  vendeur: 'Alice', client: 'Mme Mbarga', lignes: 7 },
]

const mockArticles = [
  { id: 1,  reference: 'ART-001', nom: 'Savon Dettol 100g',       categorie: 'Hygiène',      prix_vente: 800,   prix_achat: 500,  stock_actuel: 45,  stock_minimum: 20, unite: 'pièce'     },
  { id: 2,  reference: 'ART-002', nom: 'Huile palme 1L',          categorie: 'Alimentation', prix_vente: 1200,  prix_achat: 900,  stock_actuel: 8,   stock_minimum: 15, unite: 'litre'     },
  { id: 3,  reference: 'ART-003', nom: 'Riz parfumé 5kg',         categorie: 'Alimentation', prix_vente: 5500,  prix_achat: 4200, stock_actuel: 0,   stock_minimum: 10, unite: 'sac'       },
  { id: 4,  reference: 'ART-004', nom: 'Lait Gloria 400g',        categorie: 'Alimentation', prix_vente: 2200,  prix_achat: 1700, stock_actuel: 32,  stock_minimum: 12, unite: 'boîte'     },
  { id: 5,  reference: 'ART-005', nom: 'Stylos bille (boîte 10)', categorie: 'Papeterie',    prix_vente: 1500,  prix_achat: 1000, stock_actuel: 5,   stock_minimum: 8,  unite: 'boîte'     },
  { id: 6,  reference: 'ART-006', nom: 'Cahier 100 pages',        categorie: 'Papeterie',    prix_vente: 600,   prix_achat: 400,  stock_actuel: 120, stock_minimum: 30, unite: 'pièce'     },
  { id: 7,  reference: 'ART-007', nom: 'Eau minérale 1.5L',       categorie: 'Boissons',     prix_vente: 400,   prix_achat: 280,  stock_actuel: 3,   stock_minimum: 24, unite: 'bouteille' },
  { id: 8,  reference: 'ART-008', nom: 'Sucre 1kg',               categorie: 'Alimentation', prix_vente: 900,   prix_achat: 680,  stock_actuel: 28,  stock_minimum: 20, unite: 'kg'        },
  { id: 9,  reference: 'ART-009', nom: 'Farine de blé 1kg',       categorie: 'Alimentation', prix_vente: 750,   prix_achat: 550,  stock_actuel: 62,  stock_minimum: 25, unite: 'kg'        },
  { id: 10, reference: 'ART-010', nom: 'Sardines Titus 425g',     categorie: 'Alimentation', prix_vente: 1800,  prix_achat: 1300, stock_actuel: 18,  stock_minimum: 10, unite: 'boîte'     },
]

const mockFournisseurs = [
  { id: 1, nom: 'Grossiste Central',    telephone: '+237 677 001 002', email: 'central@mail.cm', delai_livraison: 2, conditions_paiement: 'Comptant',  nb_commandes: 4, total_achats: 185000 },
  { id: 2, nom: 'Import-Export Douala', telephone: '+237 699 445 566', email: 'ie@douala.cm',    delai_livraison: 4, conditions_paiement: '30j net',   nb_commandes: 2, total_achats: 42000  },
  { id: 3, nom: 'Dépôt Biyemassi',      telephone: '+237 650 112 334', email: 'depot@biyem.cm',  delai_livraison: 1, conditions_paiement: 'Comptant',  nb_commandes: 6, total_achats: 68500  },
]

const mockCommandes = [
  { id: 1, fournisseur: 'Grossiste Central', montant_total: 85000, statut: 'envoyee', date_attendue: '2025-03-18', cree_le: '2025-03-15T09:00:00', nb_lignes: 3,
    lignes: [
      { id: 1, article_id: 2, article_nom: 'Huile palme 1L',  quantite_cmd: 20, quantite_recue: 0, prix_unit: 900  },
      { id: 2, article_id: 3, article_nom: 'Riz parfumé 5kg', quantite_cmd: 10, quantite_recue: 0, prix_unit: 4200 },
    ]},
  { id: 2, fournisseur: 'Import-Export Douala', montant_total: 42000, statut: 'brouillon', date_attendue: '2025-03-22', cree_le: '2025-03-14T14:00:00', nb_lignes: 1, lignes: [] },
]

const mockDashboard = {
  ca_mois: 148700, ca_mois_prev: 132400,
  nb_ventes_mois: 86, ticket_moyen: 1729,
  marge_brute: 48500, taux_marge: 32.6,
  solde: 412300,
  solde_detail: { ventes: 148700, depots: 50000, achats: 127000, retraits: 20500 },
  brouillons_nb: 2, brouillons_montant: 37700,
  ruptures: 2, stock_bas: 3, creances: 76200,
  ca_hebdo: [
    { jour: 'Lun', ca: 18400 }, { jour: 'Mar', ca: 22100 },
    { jour: 'Mer', ca: 15600 }, { jour: 'Jeu', ca: 31200 },
    { jour: 'Ven', ca: 28900 }, { jour: 'Sam', ca: 42000 },
    { jour: 'Dim', ca: 19800 },
  ],
  top_articles: [
    { nom: 'Riz parfumé 5kg',     ventes: 48, ca: 264000 },
    { nom: 'Huile palme 1L',      ventes: 62, ca: 74400  },
    { nom: 'Savon Dettol 100g',   ventes: 91, ca: 72800  },
    { nom: 'Sardines Titus 425g', ventes: 35, ca: 63000  },
    { nom: 'Lait Gloria 400g',    ventes: 27, ca: 59400  },
  ],
  repartition_reglement: [
    { mode: 'Espèces',      montant: 68000, pct: 46 },
    { mode: 'Mobile Money', montant: 44400, pct: 30 },
    { mode: 'Crédit',       montant: 25900, pct: 17 },
    { mode: 'Carte',        montant: 10400, pct: 7  },
  ],
}

const mockClients = [
  { id: 1, nom: 'M. Kamga',   telephone: '+237 677 100 200', email: '', plafond_credit: 50000, solde_du: 15000 },
  { id: 2, nom: 'Mme Essono', telephone: '+237 699 300 400', email: '', plafond_credit: 30000, solde_du: 32000 },
  { id: 3, nom: 'M. Biya Jr', telephone: '+237 650 500 600', email: '', plafond_credit: 20000, solde_du:     0 },
  { id: 4, nom: 'Mme Mbarga', telephone: '+237 677 700 800', email: '', plafond_credit: 80000, solde_du: 29200 },
]

const mockRetraits = [
  { id: 1, montant: 5000,  motif: 'Courses personnelles', operateur: 'M. Gérant', cree_le: '2025-03-15T10:00:00' },
  { id: 2, montant: 12000, motif: 'Frais de livraison',   operateur: 'M. Gérant', cree_le: '2025-03-14T15:30:00' },
]

const mockDepots = [
  { id: 1, montant: 50000, motif: 'Apport personnel', operateur: 'M. Gérant', cree_le: '2025-03-10T09:00:00' },
]

// ─── AUTH ─────────────────────────────────────────────────────────────────────
export const authAPI = {
  login: (email, password) => {
    if (MOCK_MODE) {
      if (email === 'gerant@boutique.cm'  && password === 'demo1234')
        return mockDelay({ token: 'mock-token-gerant',  user: { id: 1, nom: 'M. Gérant',   email, role: 'gerant'  } })
      if (email === 'vendeur@boutique.cm' && password === 'demo1234')
        return mockDelay({ token: 'mock-token-vendeur', user: { id: 2, nom: 'Alice Mbida', email, role: 'vendeur' } })
      return Promise.reject({ response: { data: { message: 'Identifiants incorrects' } } })
    }
    return api.post('/auth/login', { email, password }).then(r => r.data)
  },
  me: () => MOCK_MODE
    ? mockDelay({ id: 1, nom: 'M. Gérant', email: 'gerant@boutique.cm', role: 'gerant' })
    : api.get('/auth/me').then(r => r.data),
}

// ─── DASHBOARD ────────────────────────────────────────────────────────────────
export const dashboardAPI = {
  getResume: () => MOCK_MODE
    ? mockDelay(mockDashboard)
    : api.get('/dashboard/resume').then(r => r.data),
  getAlertes: () => MOCK_MODE
    ? mockDelay([
        { id: 'r1', type: 'rupture',   message: 'Riz parfumé 5kg — stock à 0',           niveau: 'danger'  },
        { id: 'r2', type: 'stock_bas', message: 'Huile palme 1L — sous le seuil minimum', niveau: 'warning' },
      ])
    : api.get('/dashboard/alertes').then(r => r.data),
}

// ─── VENTES ───────────────────────────────────────────────────────────────────
export const ventesAPI = {
  getAll: (params) => MOCK_MODE
    ? mockDelay({ data: mockVentes, total: mockVentes.length })
    : api.get('/ventes', { params }).then(r => r.data),

  getOne: (id) => MOCK_MODE
    ? mockDelay({ ...mockVentes.find(v => v.id === Number(id)), lignes: [
        { id: 1, article_id: 1, article_nom: 'Savon Dettol 100g', quantite: 3, prix_unit: 800, total: 2400, stock_actuel: 45, unite: 'pièce' },
      ]})
    : api.get(`/ventes/${id}`).then(r => r.data),

  getStats: (periode) => MOCK_MODE
    ? mockDelay(mockDashboard)
    : api.get('/ventes/stats', { params: { periode } }).then(r => r.data),

  create: (data) => MOCK_MODE
    ? mockDelay({ id: Date.now(), ...data, statut: data.confirmer ? 'validee' : 'brouillon', cree_le: new Date().toISOString(), message: data.confirmer ? 'Vente confirmée' : 'Vente en brouillon' })
    : api.post('/ventes', data).then(r => r.data),

  update: (id, data) => MOCK_MODE
    ? mockDelay({ message: 'Brouillon mis à jour' })
    : api.put(`/ventes/${id}`, data).then(r => r.data),

  confirmer: (id) => MOCK_MODE
    ? mockDelay({ message: 'Vente confirmée avec succès' })
    : api.put(`/ventes/${id}/confirmer`).then(r => r.data),

  remettreEnBrouillon: (id) => MOCK_MODE
    ? mockDelay({ message: 'Vente remise en brouillon' })
    : api.put(`/ventes/${id}/brouillon`).then(r => r.data),

  annuler: (id) => MOCK_MODE
    ? mockDelay({ message: 'Vente annulée' })
    : api.put(`/ventes/${id}/annuler`).then(r => r.data),

  remove: (id) => MOCK_MODE
    ? mockDelay({ message: 'Brouillon supprimé' })
    : api.delete(`/ventes/${id}`).then(r => r.data),
}

// ─── STOCK ────────────────────────────────────────────────────────────────────
export const stockAPI = {
  getAll: (params) => MOCK_MODE ? mockDelay(mockArticles) : api.get('/stock', { params }).then(r => r.data),
  getOne: (id) => MOCK_MODE
    ? mockDelay({ ...mockArticles.find(a => a.id === Number(id)), mouvements: [] })
    : api.get(`/stock/${id}`).then(r => r.data),
  getAlertes: () => MOCK_MODE
    ? mockDelay(mockArticles.filter(a => a.stock_actuel === 0 || a.stock_actuel < a.stock_minimum))
    : api.get('/stock/alertes').then(r => r.data),
  getReappro: () => MOCK_MODE
    ? mockDelay(mockArticles.filter(a => a.stock_actuel < a.stock_minimum).map(a => ({ ...a, consommation_jour: 1.2, delai_livraison: 3, qte_suggeree: Math.max(a.stock_minimum * 2 - a.stock_actuel, a.stock_minimum) })))
    : api.get('/stock/reappro').then(r => r.data),
  getValeur: () => MOCK_MODE
    ? mockDelay({ valeur_totale: mockArticles.reduce((s, a) => s + a.stock_actuel * a.prix_achat, 0), nb_references: mockArticles.length, ruptures: mockArticles.filter(a => a.stock_actuel === 0).length, stock_bas: mockArticles.filter(a => a.stock_actuel > 0 && a.stock_actuel < a.stock_minimum).length })
    : api.get('/stock/valeur').then(r => r.data),
  getCategories: () => MOCK_MODE
    ? mockDelay([{ id: 1, nom: 'Alimentation' }, { id: 2, nom: 'Hygiène' }, { id: 3, nom: 'Boissons' }, { id: 4, nom: 'Papeterie' }, { id: 5, nom: 'Divers' }])
    : api.get('/stock/categories').then(r => r.data),
  createArticle: (data) => MOCK_MODE ? mockDelay({ id: Date.now(), ...data, stock_actuel: Number(data.stock_actuel) || 0 }) : api.post('/stock/articles', data).then(r => r.data),
  updateArticle: (id, data) => MOCK_MODE ? mockDelay({ message: 'Article mis à jour' }) : api.put(`/stock/articles/${id}`, data).then(r => r.data),
  deleteArticle: (id) => MOCK_MODE ? mockDelay({ message: 'Article archivé' }) : api.delete(`/stock/articles/${id}`).then(r => r.data),
  ajustement: (data) => MOCK_MODE ? mockDelay({ stock_avant: 10, stock_apres: Number(data.quantite), message: 'Ajustement enregistré' }) : api.post('/stock/ajustement', data).then(r => r.data),
}

// ─── ACHATS ───────────────────────────────────────────────────────────────────
export const achatsAPI = {
  getCommandes: (params) => MOCK_MODE ? mockDelay({ data: mockCommandes, total: mockCommandes.length }) : api.get('/achats/commandes', { params }).then(r => r.data),
  getCommande: (id) => MOCK_MODE ? mockDelay(mockCommandes.find(c => c.id === Number(id)) ?? {}) : api.get(`/achats/commandes/${id}`).then(r => r.data),
  createCommande: (data) => MOCK_MODE ? mockDelay({ id: Date.now(), ...data, statut: 'brouillon', cree_le: new Date().toISOString() }) : api.post('/achats/commandes', data).then(r => r.data),
  updateCommande: (id, data) => MOCK_MODE ? mockDelay({ message: 'Commande mise à jour' }) : api.put(`/achats/commandes/${id}`, data).then(r => r.data),
  deleteCommande: (id) => MOCK_MODE ? mockDelay({ message: 'Commande supprimée' }) : api.delete(`/achats/commandes/${id}`).then(r => r.data),
  updateStatut: (id, statut) => MOCK_MODE ? mockDelay({ message: 'Statut mis à jour' }) : api.put(`/achats/commandes/${id}/statut`, { statut }).then(r => r.data),
  recevoirCommande: (id, data) => MOCK_MODE ? mockDelay({ statut: 'recue', message: 'Réception enregistrée' }) : api.put(`/achats/commandes/${id}/reception`, data).then(r => r.data),

  getFournisseurs: () => MOCK_MODE ? mockDelay(mockFournisseurs) : api.get('/achats/fournisseurs').then(r => r.data),
  createFournisseur: (data) => MOCK_MODE ? mockDelay({ id: Date.now(), ...data, nb_commandes: 0, total_achats: 0 }) : api.post('/achats/fournisseurs', data).then(r => r.data),
  updateFournisseur: (id, data) => MOCK_MODE ? mockDelay({ message: 'Fournisseur mis à jour' }) : api.put(`/achats/fournisseurs/${id}`, data).then(r => r.data),
  deleteFournisseur: (id) => MOCK_MODE ? mockDelay({ message: 'Fournisseur archivé' }) : api.delete(`/achats/fournisseurs/${id}`).then(r => r.data),

  getClients: (params) => MOCK_MODE ? mockDelay(mockClients) : api.get('/achats/clients', { params }).then(r => r.data),
  getClient: (id) => MOCK_MODE ? mockDelay(mockClients.find(c => c.id === Number(id)) ?? {}) : api.get(`/achats/clients/${id}`).then(r => r.data),
  createClient: (data) => MOCK_MODE ? mockDelay({ id: Date.now(), ...data, solde_du: 0 }) : api.post('/achats/clients', data).then(r => r.data),
  updateClient: (id, data) => MOCK_MODE ? mockDelay({ message: 'Client mis à jour' }) : api.put(`/achats/clients/${id}`, data).then(r => r.data),
  deleteClient: (id) => MOCK_MODE ? mockDelay({ message: 'Client archivé' }) : api.delete(`/achats/clients/${id}`).then(r => r.data),
  paiementClient: (id, montant) => MOCK_MODE ? mockDelay({ solde_actuel: 0 }) : api.put(`/achats/clients/${id}/paiement`, { montant }).then(r => r.data),
}

// ─── DASHBOARD CAISSE ─────────────────────────────────────────────────────────
export const caisseAPI = {
  getHistorique: (params) => MOCK_MODE
    ? mockDelay({
        solde: 412300, total_credit: 559700, total_debit: 147400,
        mouvements: [
          { type: 'vente',   id: 7, montant: 44000, libelle: 'Vente #7 — Mme Mbarga',         cree_le: '2025-03-15T08:30:00', operateur: 'Alice',     sens: 'credit' },
          { type: 'vente',   id: 1, montant: 15500, libelle: 'Vente #1 — Anonyme',             cree_le: '2025-03-15T08:00:00', operateur: 'Alice',     sens: 'credit' },
          { type: 'retrait', id: 1, montant: 5000,  libelle: 'Retrait — Courses personnelles', cree_le: '2025-03-14T15:30:00', operateur: 'M. Gérant', sens: 'debit'  },
          { type: 'achat',   id: 1, montant: 85000, libelle: 'Achat #1 — Grossiste Central',   cree_le: '2025-03-14T09:00:00', operateur: 'M. Gérant', sens: 'debit'  },
          { type: 'depot',   id: 1, montant: 50000, libelle: 'Dépôt — Apport personnel',       cree_le: '2025-03-10T09:00:00', operateur: 'M. Gérant', sens: 'credit' },
        ]
      })
    : api.get('/dashboard/caisse', { params }).then(r => r.data),
}

// ─── RETRAITS ─────────────────────────────────────────────────────────────────
export const retraitsAPI = {
  getAll: (params) => MOCK_MODE ? mockDelay({ data: mockRetraits, total_mois: 17000 }) : api.get('/retraits', { params }).then(r => r.data),
  create: (data) => MOCK_MODE ? mockDelay({ id: Date.now(), ...data, operateur: 'M. Gérant', cree_le: new Date().toISOString(), message: 'Retrait enregistré' }) : api.post('/retraits', data).then(r => r.data),
  remove: (id) => MOCK_MODE ? mockDelay({ message: 'Supprimé' }) : api.delete(`/retraits/${id}`).then(r => r.data),
}

// ─── DÉPÔTS ───────────────────────────────────────────────────────────────────
export const depostsAPI = {
  getAll: (params) => MOCK_MODE ? mockDelay({ data: mockDepots, total_mois: 50000 }) : api.get('/depots', { params }).then(r => r.data),
  create: (data) => MOCK_MODE ? mockDelay({ id: Date.now(), ...data, operateur: 'M. Gérant', cree_le: new Date().toISOString(), message: 'Dépôt enregistré' }) : api.post('/depots', data).then(r => r.data),
  remove: (id) => MOCK_MODE ? mockDelay({ message: 'Supprimé' }) : api.delete(`/depots/${id}`).then(r => r.data),
}

// ─── Helper erreur ────────────────────────────────────────────────────────────
export function getErrMsg(err, defaut = 'Erreur inattendue') {
  return err?.response?.data?.message || err?.message || defaut
}

export default api
