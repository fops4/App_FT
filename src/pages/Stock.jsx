import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { stockAPI, achatsAPI, getErrMsg } from '../api'
import { Icon } from '../components/Icons'
import Modal from '../components/Modal'
import { formatMontant, stockStatut } from '../utils'
import toast from 'react-hot-toast'

// ─── Modal : article (création ET édition) ────────────────────────────────────
function ArticleModal({ article = null, onClose }) {
  const qc       = useQueryClient()
  const isEdit   = !!article
  const { data: categories = [] } = useQuery({ queryKey: ['categories'], queryFn: () => stockAPI.getCategories() })

  const [form, setForm] = useState({
    reference:    article?.reference    || '',
    nom:          article?.nom          || '',
    categorie_id: article?.categorie_id || '',
    prix_achat:   article?.prix_achat   || '',
    prix_vente:   article?.prix_vente   || '',
    stock_actuel: article?.stock_actuel ?? 0,
    stock_minimum:article?.stock_minimum|| 5,
    unite:        article?.unite        || 'pièce',
  })
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const mutation = useMutation({
    mutationFn: () => isEdit
      ? stockAPI.updateArticle(article.id, form)
      : stockAPI.createArticle(form),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['stock'] })
      qc.invalidateQueries({ queryKey: ['stock-valeur'] })
      toast.success(isEdit ? 'Article mis à jour' : 'Article créé')
      onClose()
    },
    onError: (err) => toast.error(getErrMsg(err)),
  })

  return (
    <Modal
      title={isEdit ? `Modifier — ${article.nom}` : 'Nouvel article'}
      onClose={onClose}
      footer={<>
        <button className="btn btn-outline" onClick={onClose}>Annuler</button>
        <button className="btn btn-primary"
          onClick={() => mutation.mutate()}
          disabled={!form.nom || !form.prix_vente || mutation.isPending}>
          {mutation.isPending ? 'Enregistrement...' : (isEdit ? 'Enregistrer' : 'Créer')}
        </button>
      </>}
    >
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
        <div className="form-group">
          <label className="form-label">Référence</label>
          <input className="form-input" placeholder="ART-XXX" value={form.reference} onChange={e => set('reference', e.target.value)} />
        </div>
        <div className="form-group">
          <label className="form-label">Catégorie</label>
          <select className="form-input" value={form.categorie_id} onChange={e => set('categorie_id', e.target.value)}>
            <option value="">— Aucune —</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.nom}</option>)}
          </select>
        </div>
      </div>
      <div className="form-group">
        <label className="form-label">Nom de l'article *</label>
        <input className="form-input" value={form.nom} onChange={e => set('nom', e.target.value)} />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
        <div className="form-group">
          <label className="form-label">Prix d'achat (XAF)</label>
          <input type="number" min="0" className="form-input" value={form.prix_achat} onChange={e => set('prix_achat', e.target.value)} />
        </div>
        <div className="form-group">
          <label className="form-label">Prix de vente (XAF) *</label>
          <input type="number" min="0" className="form-input" value={form.prix_vente} onChange={e => set('prix_vente', e.target.value)} />
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14 }}>
        {!isEdit && (
          <div className="form-group">
            <label className="form-label">Stock initial</label>
            <input type="number" min="0" className="form-input" value={form.stock_actuel} onChange={e => set('stock_actuel', e.target.value)} />
          </div>
        )}
        <div className="form-group">
          <label className="form-label">Stock minimum</label>
          <input type="number" min="0" className="form-input" value={form.stock_minimum} onChange={e => set('stock_minimum', e.target.value)} />
        </div>
        <div className="form-group">
          <label className="form-label">Unité</label>
          <input className="form-input" value={form.unite} onChange={e => set('unite', e.target.value)} />
        </div>
      </div>
    </Modal>
  )
}

// ─── Modal : confirmation suppression ────────────────────────────────────────
function ConfirmDeleteModal({ article, onClose }) {
  const qc = useQueryClient()
  const mutation = useMutation({
    mutationFn: () => stockAPI.deleteArticle(article.id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['stock'] })
      qc.invalidateQueries({ queryKey: ['stock-valeur'] })
      toast.success('Article archivé')
      onClose()
    },
    onError: (err) => toast.error(getErrMsg(err)),
  })

  return (
    <Modal
      title="Archiver l'article"
      onClose={onClose}
      footer={<>
        <button className="btn btn-outline" onClick={onClose}>Annuler</button>
        <button className="btn btn-danger" onClick={() => mutation.mutate()} disabled={mutation.isPending}>
          {mutation.isPending ? 'Archivage...' : 'Confirmer l\'archivage'}
        </button>
      </>}
    >
      <p style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
        L'article <strong>{article.nom}</strong> sera archivé et n'apparaîtra plus dans les listes.
        Les données historiques (ventes, mouvements) sont conservées.
      </p>
    </Modal>
  )
}

// ─── Modal : ajustement de stock ──────────────────────────────────────────────
function AjustementModal({ article, onClose }) {
  const qc = useQueryClient()
  const [type, setType]         = useState('ajustement')
  const [quantite, setQuantite] = useState(article.stock_actuel)
  const [note, setNote]         = useState('')

  const mutation = useMutation({
    mutationFn: () => stockAPI.ajustement({ article_id: article.id, type, quantite: Number(quantite), note }),
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ['stock'] })
      qc.invalidateQueries({ queryKey: ['stock-valeur'] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
      toast.success(`Stock mis à jour : ${data.stock_avant} → ${data.stock_apres}`)
      onClose()
    },
    onError: (err) => toast.error(getErrMsg(err)),
  })

  const typeLabels = {
    entree:      'Entrée en stock',
    sortie:      'Sortie de stock',
    ajustement:  'Inventaire (fixer la quantité)',
    casse:       'Casse / perte',
  }

  return (
    <Modal
      title={`Ajustement — ${article.nom}`}
      onClose={onClose}
      footer={<>
        <button className="btn btn-outline" onClick={onClose}>Annuler</button>
        <button className="btn btn-primary" onClick={() => mutation.mutate()} disabled={mutation.isPending}>
          Enregistrer
        </button>
      </>}
    >
      <div style={{ padding: '10px 14px', background: 'var(--bg-input)', borderRadius: 8, fontSize: 13, marginBottom: 4 }}>
        Stock actuel : <strong style={{ fontFamily: 'var(--font-mono)' }}>{article.stock_actuel} {article.unite}</strong>
      </div>
      <div className="form-group">
        <label className="form-label">Type</label>
        <select className="form-input" value={type} onChange={e => setType(e.target.value)}>
          {Object.entries(typeLabels).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </div>
      <div className="form-group">
        <label className="form-label">{type === 'ajustement' ? 'Nouvelle quantité' : 'Quantité'}</label>
        <input type="number" min="0" className="form-input" value={quantite} onChange={e => setQuantite(e.target.value)} />
      </div>
      <div className="form-group">
        <label className="form-label">Motif / note</label>
        <input className="form-input" placeholder="Inventaire mensuel, retour fournisseur…" value={note} onChange={e => setNote(e.target.value)} />
      </div>
    </Modal>
  )
}

// ─── Onglet Articles ──────────────────────────────────────────────────────────
function OngletArticles({ search, filtreStatut }) {
  const [editArticle, setEditArticle]     = useState(null)
  const [deleteArticle, setDeleteArticle] = useState(null)
  const [ajustArticle, setAjustArticle]   = useState(null)

  const { data: articles = [], isLoading } = useQuery({
    queryKey: ['stock', search, filtreStatut],
    queryFn:  () => stockAPI.getAll({ search: search || undefined, statut: filtreStatut || undefined }),
  })

  if (isLoading) return <div className="loader"><div className="spinner" /></div>

  return (
    <>
      <div className="card" style={{ padding: 0 }}>
        <div className="table-wrap">
          {articles.length === 0 ? (
            <div className="empty-state">
              <Icon name="package" size={36} />
              <p>Aucun article trouvé</p>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Réf.</th>
                  <th>Article</th>
                  <th>Catégorie</th>
                  <th>Prix achat</th>
                  <th>Prix vente</th>
                  <th style={{ textAlign: 'right' }}>Stock</th>
                  <th style={{ width: 160 }}>Niveau</th>
                  <th>Statut</th>
                  <th style={{ width: 100 }}></th>
                </tr>
              </thead>
              <tbody>
                {articles.map(a => {
                  const { cls, label } = stockStatut(a.stock_actuel, a.stock_minimum)
                  const pct = a.stock_minimum > 0
                    ? Math.min(100, Math.round((a.stock_actuel / (a.stock_minimum * 2)) * 100))
                    : 100
                  return (
                    <tr key={a.id}>
                      <td style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-muted)' }}>{a.reference || '—'}</td>
                      <td style={{ fontWeight: 500 }}>{a.nom}</td>
                      <td style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{a.categorie || '—'}</td>
                      <td style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-secondary)' }}>{formatMontant(a.prix_achat)}</td>
                      <td style={{ fontFamily: 'var(--font-mono)', fontSize: 13 }}>{formatMontant(a.prix_vente)}</td>
                      <td style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', fontWeight: 600, color: a.stock_actuel === 0 ? 'var(--danger)' : 'var(--text-primary)' }}>
                        {a.stock_actuel} <span style={{ fontSize: 11, fontWeight: 400, color: 'var(--text-muted)', fontFamily: 'var(--font)' }}>{a.unite}</span>
                      </td>
                      <td>
                        <div className="stock-bar">
                          <div className="stock-bar-track">
                            <div className={`stock-bar-fill ${cls}`} style={{ width: pct + '%' }} />
                          </div>
                          <span style={{ fontSize: 11, color: 'var(--text-muted)', minWidth: 28, textAlign: 'right' }}>/{a.stock_minimum}</span>
                        </div>
                      </td>
                      <td>
                        <span className={`badge ${cls === 'danger' ? 'badge-danger' : cls === 'warning' ? 'badge-warning' : 'badge-success'}`}>
                          {label}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 2 }}>
                          <button className="btn btn-ghost btn-icon" title="Ajuster le stock" onClick={() => setAjustArticle(a)}>
                            <Icon name="refresh" size={13} />
                          </button>
                          <button className="btn btn-ghost btn-icon" title="Modifier" onClick={() => setEditArticle(a)}>
                            <Icon name="edit" size={13} />
                          </button>
                          <button className="btn btn-ghost btn-icon" title="Archiver" onClick={() => setDeleteArticle(a)}
                            style={{ color: 'var(--danger)' }}>
                            <Icon name="trash" size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {editArticle   && <ArticleModal  article={editArticle}   onClose={() => setEditArticle(null)} />}
      {deleteArticle && <ConfirmDeleteModal article={deleteArticle} onClose={() => setDeleteArticle(null)} />}
      {ajustArticle  && <AjustementModal   article={ajustArticle}  onClose={() => setAjustArticle(null)} />}
    </>
  )
}

// ─── Onglet Alertes ───────────────────────────────────────────────────────────
function OngletAlertes() {
  const { data: alertes = [], isLoading } = useQuery({
    queryKey: ['stock-alertes'],
    queryFn:  () => stockAPI.getAlertes(),
    refetchInterval: 1000 * 60 * 5,
  })

  if (isLoading) return <div className="loader"><div className="spinner" /></div>

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {alertes.length === 0 ? (
        <div className="empty-state">
          <Icon name="checkCircle" size={36} style={{ color: 'var(--success)' }} />
          <p>Aucune alerte de stock — tout est OK !</p>
        </div>
      ) : alertes.map(a => (
        <div key={a.id} className="card" style={{
          display: 'flex', alignItems: 'center', gap: 16, padding: '14px 20px',
          borderLeft: `3px solid ${a.stock_actuel === 0 ? 'var(--danger)' : 'var(--warning)'}`,
        }}>
          <Icon name="alertTriangle" size={18} style={{ color: a.stock_actuel === 0 ? 'var(--danger)' : 'var(--warning)', flexShrink: 0 }} />
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 500, fontSize: 14 }}>{a.nom}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{a.categorie} · Réf. {a.reference || '—'}</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: 20, color: a.stock_actuel === 0 ? 'var(--danger)' : 'var(--warning)' }}>{a.stock_actuel}</div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>min. {a.stock_minimum}</div>
          </div>
          <span className={`badge ${a.stock_actuel === 0 ? 'badge-danger' : 'badge-warning'}`}>
            {a.stock_actuel === 0 ? 'Rupture' : 'Stock bas'}
          </span>
        </div>
      ))}
    </div>
  )
}

// ─── Onglet Réappro ───────────────────────────────────────────────────────────
function OngletReappro() {
  const qc = useQueryClient()
  const { data: reappro = [], isLoading } = useQuery({
    queryKey: ['stock-reappro'],
    queryFn:  () => stockAPI.getReappro(),
  })
  const { data: fournisseurs = [] } = useQuery({
    queryKey: ['fournisseurs'],
    queryFn:  () => achatsAPI.getFournisseurs(),
  })

  const [selectionnes, setSelectionnes] = useState(new Set())
  const [fournisseurId, setFournisseurId] = useState('')
  const toggle = id => setSelectionnes(s => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n })

  const genererCommande = useMutation({
    mutationFn: () => {
      const lignes = reappro
        .filter(r => selectionnes.has(r.id))
        .map(r => ({
          article_id:   r.id,
          article_nom:  r.nom,
          quantite_cmd: r.qte_suggeree,
          prix_unit:    r.prix_achat,
        }))
      return achatsAPI.createCommande({ fournisseur_id: fournisseurId || null, lignes })
    },
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ['commandes'] })
      setSelectionnes(new Set())
      toast.success(`Bon de commande #${data.id} créé en brouillon — consultez l'onglet Achats`)
    },
    onError: (err) => toast.error(getErrMsg(err)),
  })

  const totalCommande = reappro
    .filter(r => selectionnes.has(r.id))
    .reduce((s, r) => s + r.qte_suggeree * r.prix_achat, 0)

  if (isLoading) return <div className="loader"><div className="spinner" /></div>

  return (
    <div>
      {reappro.length === 0 ? (
        <div className="empty-state">
          <Icon name="checkCircle" size={36} style={{ color: 'var(--success)' }} />
          <p>Tous les stocks sont au-dessus du minimum</p>
        </div>
      ) : (
        <>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, padding: '12px 18px', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)' }}>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
              <button className="btn btn-ghost btn-sm" onClick={() => setSelectionnes(new Set(reappro.map(r => r.id)))}>Tout sélectionner</button>
              <button className="btn btn-ghost btn-sm" onClick={() => setSelectionnes(new Set())}>Tout désélectionner</button>
              <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{selectionnes.size} sélectionné(s)</span>
            </div>
            {selectionnes.size > 0 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <select className="form-input" style={{ width: 180, fontSize: 13 }} value={fournisseurId} onChange={e => setFournisseurId(e.target.value)}>
                  <option value="">Fournisseur (opt.)</option>
                  {fournisseurs.map(f => <option key={f.id} value={f.id}>{f.nom}</option>)}
                </select>
                <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 600, color: 'var(--accent)' }}>{formatMontant(totalCommande)}</span>
                <button className="btn btn-primary btn-sm"
                  onClick={() => genererCommande.mutate()}
                  disabled={genererCommande.isPending}>
                  <Icon name="clipboard" size={14} />
                  {genererCommande.isPending ? 'Création...' : 'Générer bon de commande'}
                </button>
              </div>
            )}
          </div>
          <div className="card" style={{ padding: 0 }}>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th style={{ width: 36 }}></th>
                    <th>Article</th>
                    <th>Catégorie</th>
                    <th style={{ textAlign: 'right' }}>Stock actuel</th>
                    <th style={{ textAlign: 'right' }}>Minimum</th>
                    <th style={{ textAlign: 'right' }}>Conso/jour</th>
                    <th style={{ textAlign: 'right' }}>Délai fourn.</th>
                    <th style={{ textAlign: 'right' }}>Qté suggérée</th>
                    <th style={{ textAlign: 'right' }}>Montant estimé</th>
                  </tr>
                </thead>
                <tbody>
                  {reappro.map(r => (
                    <tr key={r.id} style={{ background: selectionnes.has(r.id) ? 'rgba(196,98,45,0.04)' : undefined }}>
                      <td>
                        <input type="checkbox" checked={selectionnes.has(r.id)} onChange={() => toggle(r.id)}
                          style={{ cursor: 'pointer', width: 15, height: 15, accentColor: 'var(--accent)' }} />
                      </td>
                      <td style={{ fontWeight: 500 }}>{r.nom}</td>
                      <td style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{r.categorie || '—'}</td>
                      <td style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', color: r.stock_actuel === 0 ? 'var(--danger)' : 'var(--warning)', fontWeight: 600 }}>{r.stock_actuel}</td>
                      <td style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>{r.stock_minimum}</td>
                      <td style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', fontSize: 13 }}>{r.consommation_jour}</td>
                      <td style={{ textAlign: 'right' }}><span className="badge badge-info">{r.delai_livraison}j</span></td>
                      <td style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--accent)' }}>{r.qte_suggeree}</td>
                      <td style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', fontSize: 13 }}>{formatMontant(r.qte_suggeree * r.prix_achat)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

// ─── Récap stock ──────────────────────────────────────────────────────────────
function RecapStock() {
  const { data } = useQuery({ queryKey: ['stock-valeur'], queryFn: () => stockAPI.getValeur() })
  if (!data) return null
  return (
    <div className="grid-4" style={{ marginBottom: 20 }}>
      {[
        { label: 'Valeur du stock',    val: formatMontant(data.valeur_totale), icon: 'package',       accent: true },
        { label: 'Références actives', val: data.nb_references,                icon: 'clipboard' },
        { label: 'Ruptures',           val: data.ruptures,                     icon: 'alertTriangle', danger: data.ruptures > 0 },
        { label: 'Stock bas',          val: data.stock_bas,                    icon: 'alertTriangle', warn: data.stock_bas > 0 },
      ].map((item, i) => (
        <div key={i} className="card" style={{ position: 'relative', overflow: 'hidden' }}>
          {item.accent && <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg, var(--accent-light) 0%, transparent 60%)', pointerEvents: 'none' }} />}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
            <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{item.label}</span>
            <div style={{ width: 30, height: 30, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: item.danger ? 'var(--danger-bg)' : item.warn ? 'var(--warning-bg)' : item.accent ? 'var(--accent-light)' : 'var(--bg-input)',
              color: item.danger ? 'var(--danger)' : item.warn ? 'var(--warning)' : item.accent ? 'var(--accent)' : 'var(--text-secondary)',
            }}>
              <Icon name={item.icon} size={14} />
            </div>
          </div>
          <div style={{ fontSize: 24, fontWeight: 600, fontFamily: 'var(--font-mono)',
            color: item.danger ? 'var(--danger)' : item.warn ? 'var(--warning)' : 'var(--text-primary)' }}>
            {item.val}
          </div>
        </div>
      ))}
    </div>
  )
}

// ─── Page principale ──────────────────────────────────────────────────────────
export default function Stock() {
  const [onglet, setOnglet]         = useState('articles')
  const [showNouvel, setShowNouvel] = useState(false)
  const [search, setSearch]         = useState('')
  const [filtreStatut, setFiltreStatut] = useState('')

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Stock</h1>
          <p className="page-subtitle">Gestion des articles, niveaux et réapprovisionnement</p>
        </div>
        {onglet === 'articles' && (
          <button className="btn btn-primary" onClick={() => setShowNouvel(true)}>
            <Icon name="plus" size={15} /> Nouvel article
          </button>
        )}
      </div>

      <RecapStock />

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
        <div className="period-tabs" style={{ display: 'inline-flex' }}>
          <button className={`period-tab ${onglet === 'articles' ? 'active' : ''}`} onClick={() => setOnglet('articles')}>Articles</button>
          <button className={`period-tab ${onglet === 'alertes'  ? 'active' : ''}`} onClick={() => setOnglet('alertes')}>Alertes</button>
          <button className={`period-tab ${onglet === 'reappro'  ? 'active' : ''}`} onClick={() => setOnglet('reappro')}>Réappro → Commande</button>
        </div>

        {onglet === 'articles' && (
          <div className="filters" style={{ margin: 0 }}>
            <div className="search-input-wrap" style={{ width: 240 }}>
              <Icon name="search" size={14} />
              <input className="form-input" placeholder="Rechercher…" value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <select className="form-input" style={{ width: 160 }} value={filtreStatut} onChange={e => setFiltreStatut(e.target.value)}>
              <option value="">Tous les statuts</option>
              <option value="rupture">Rupture</option>
              <option value="stock_bas">Stock bas</option>
              <option value="ok">OK</option>
            </select>
          </div>
        )}
      </div>

      {onglet === 'articles' && <OngletArticles search={search} filtreStatut={filtreStatut} />}
      {onglet === 'alertes'  && <OngletAlertes />}
      {onglet === 'reappro'  && <OngletReappro />}

      {showNouvel && <ArticleModal onClose={() => setShowNouvel(false)} />}
    </div>
  )
}
