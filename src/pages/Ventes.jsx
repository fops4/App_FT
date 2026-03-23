import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { ventesAPI, stockAPI, achatsAPI, getErrMsg } from '../api'
import { Icon } from '../components/Icons'
import Modal from '../components/Modal'
import { formatMontant, formatDate, modeReglementLabel, statutVenteLabel } from '../utils'
import toast from 'react-hot-toast'

// ─── Modal vente (création + édition) ─────────────────────────────────────────
function VenteModal({ vente = null, onClose }) {
  const qc     = useQueryClient()
  const isEdit = !!vente

  const { data: articles = [] } = useQuery({ queryKey: ['stock'], queryFn: () => stockAPI.getAll() })
  const { data: clients   = [] } = useQuery({ queryKey: ['clients'], queryFn: () => achatsAPI.getClients() })
  const [client,    setClient]    = useState(vente?.client_nom !== 'Anonyme' ? vente?.client_nom || '' : '')
  const [clientId,  setClientId]  = useState(vente?.client_id || '')
  const [mode,      setMode]      = useState(vente?.mode_reglement || 'especes')
  const [note,      setNote]      = useState(vente?.note || '')
  const [lignes, setLignes] = useState(
    isEdit && vente.lignes?.length
      ? vente.lignes.map(l => ({ article_id: l.article_id || '', quantite: l.quantite, prix_unit: l.prix_unit, _nom: l.article_nom }))
      : [{ article_id: '', quantite: 1, prix_unit: 0, _nom: '' }]
  )

  const addLigne    = () => setLignes(l => [...l, { article_id: '', quantite: 1, prix_unit: 0, _nom: '' }])
  const removeLigne = i  => setLignes(l => l.filter((_, j) => j !== i))

  const updateLigne = (i, field, value) => {
    setLignes(prev => {
      const next = [...prev]
      next[i] = { ...next[i], [field]: value }
      if (field === 'article_id') {
        const art = articles.find(a => a.id === Number(value))
        if (art) { next[i].prix_unit = art.prix_vente; next[i]._nom = art.nom }
      }
      return next
    })
  }

  const lignesValides = lignes.filter(l => l.article_id)
  const total = lignesValides.reduce((s, l) => s + Number(l.prix_unit) * Number(l.quantite), 0)
  const payload = {
    client_nom:     client || 'Anonyme',
    client_id:      clientId || null,
    mode_reglement: mode,
    note,
    lignes: lignesValides.map(l => ({ article_id: Number(l.article_id), quantite: Number(l.quantite), prix_unit: Number(l.prix_unit) })),
  }

  // Sauvegarder en brouillon
  const saveDraft = useMutation({
    mutationFn: () => isEdit
      ? ventesAPI.update(vente.id, payload)
      : ventesAPI.create({ ...payload, confirmer: false }),
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ['ventes'] })
      toast.success(data.message || (isEdit ? 'Brouillon mis à jour' : 'Vente enregistrée en brouillon'))
      onClose()
    },
    onError: (err) => toast.error(getErrMsg(err)),
  })

  // Confirmer (déduction stock)
  const confirm = useMutation({
    mutationFn: async () => {
      if (isEdit) {
        // Si c'est déjà un brouillon : update puis confirmer
        await ventesAPI.update(vente.id, payload)
        return ventesAPI.confirmer(vente.id)
      } else {
        // Créer directement confirmée
        return ventesAPI.create({ ...payload, confirmer: true })
      }
    },
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ['ventes'] })
      qc.invalidateQueries({ queryKey: ['stock'] })
      qc.invalidateQueries({ queryKey: ['stock-valeur'] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
      toast.success(data.message || 'Vente confirmée avec succès !')
      onClose()
    },
    onError: (err) => toast.error(getErrMsg(err)),
  })

  const isBusy = saveDraft.isPending || confirm.isPending

  return (
    <Modal
      title={isEdit ? `Modifier vente #${vente.id}` : 'Nouvelle vente'}
      onClose={onClose}
      maxWidth={660}
      footer={
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
          <button className="btn btn-outline" onClick={onClose} disabled={isBusy}>Annuler</button>
          <button className="btn btn-outline" onClick={() => saveDraft.mutate()} disabled={!lignesValides.length || isBusy}>
            <Icon name="clipboard" size={14} />
            {saveDraft.isPending ? 'Enregistrement...' : 'Brouillon'}
          </button>
          <button className="btn btn-primary" onClick={() => confirm.mutate()} disabled={!lignesValides.length || isBusy}>
            <Icon name="checkCircle" size={14} />
            {confirm.isPending ? 'Confirmation...' : `Confirmer — ${formatMontant(total)}`}
          </button>
        </div>
      }
    >
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
        <div className="form-group">
          <label className="form-label">Client (optionnel)</label>
          <input className="form-input" placeholder="Nom du client" value={client} onChange={e => setClient(e.target.value)} />
        </div>
        <div className="form-group">
          <label className="form-label">Mode de règlement</label>
          <select className="form-input" value={mode} onChange={e => setMode(e.target.value)}>
            <option value="especes">Espèces</option>
            <option value="mobile_money">Mobile Money</option>
            <option value="carte">Carte</option>
            <option value="credit">Crédit client</option>
          </select>
        </div>
      </div>

      {mode === 'credit' && clients.length > 0 && (
        <div className="form-group">
          <label className="form-label">Client en compte</label>
          <select className="form-input" value={clientId} onChange={e => setClientId(e.target.value)}>
            <option value="">— Sélectionner —</option>
            {clients.map(c => (
              <option key={c.id} value={c.id}>{c.nom} (solde dû : {formatMontant(c.solde_du)})</option>
            ))}
          </select>
        </div>
      )}

      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <label className="form-label" style={{ margin: 0 }}>Articles</label>
          <button className="btn btn-ghost btn-sm" onClick={addLigne}><Icon name="plus" size={13} /> Ajouter</button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {lignes.map((l, i) => (
            <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 80px 120px 32px', gap: 6, alignItems: 'center' }}>
              <select className="form-input" value={l.article_id} onChange={e => updateLigne(i, 'article_id', e.target.value)}>
                <option value="">— Article —</option>
                {articles.map(a => (
                  <option key={a.id} value={a.id}>
                    {a.nom} (stock: {a.stock_actuel})
                  </option>
                ))}
              </select>
              <input type="number" min="1" className="form-input" value={l.quantite} onChange={e => updateLigne(i, 'quantite', e.target.value)} placeholder="Qté" />
              <input type="number" min="0" className="form-input" value={l.prix_unit} onChange={e => updateLigne(i, 'prix_unit', e.target.value)} placeholder="Prix unit." />
              <button className="btn btn-ghost btn-icon" onClick={() => removeLigne(i)} style={{ padding: 6 }}>
                <Icon name="x" size={14} style={{ color: 'var(--danger)' }} />
              </button>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 12, padding: '10px 14px', background: 'var(--bg-input)', borderRadius: 8, display: 'flex', justifyContent: 'space-between', fontSize: 15, fontWeight: 600 }}>
          <span>Total</span>
          <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent)' }}>{formatMontant(total)}</span>
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">Note (optionnel)</label>
        <input className="form-input" placeholder="Note interne…" value={note} onChange={e => setNote(e.target.value)} />
      </div>
    </Modal>
  )
}

// ─── Page Ventes ──────────────────────────────────────────────────────────────
export default function Ventes() {
  const qc = useQueryClient()
  const [showModal,  setShowModal]  = useState(false)
  const [editVente,  setEditVente]  = useState(null)   // vente chargée pour édition
  const [search,     setSearch]     = useState('')
  const [periode,    setPeriode]    = useState('mois')
  const [filtreStatut, setFiltreStatut] = useState('')
  const [loadingId,  setLoadingId]  = useState(null)

  const { data, isLoading } = useQuery({
    queryKey: ['ventes', periode, filtreStatut],
    queryFn:  () => ventesAPI.getAll({ periode, statut: filtreStatut || undefined }),
  })

  const ventes   = data?.data ?? []
  const filtered = ventes.filter(v =>
    !search ||
    v.client?.toLowerCase().includes(search.toLowerCase()) ||
    v.vendeur?.toLowerCase().includes(search.toLowerCase())
  )

  const totalCA  = filtered.filter(v => v.statut === 'validee').reduce((s, v) => s + v.montant_total, 0)
  const nbValide = filtered.filter(v => v.statut === 'validee').length
  const nbDraft  = filtered.filter(v => v.statut === 'brouillon').length

  // Ouvrir modal édition avec détail chargé
  const ouvrirEdit = async (vente) => {
    setLoadingId(vente.id)
    try {
      const detail = await ventesAPI.getOne(vente.id)
      setEditVente(detail)
    } catch (err) {
      toast.error(getErrMsg(err))
    } finally { setLoadingId(null) }
  }

  const confirmerVente = useMutation({
    mutationFn: (id) => ventesAPI.confirmer(id),
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ['ventes'] })
      qc.invalidateQueries({ queryKey: ['stock'] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
      toast.success(data.message || 'Vente confirmée !')
    },
    onError: (err) => toast.error(getErrMsg(err)),
  })

  const remettreEnBrouillon = useMutation({
    mutationFn: (id) => ventesAPI.remettreEnBrouillon(id),
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ['ventes'] })
      qc.invalidateQueries({ queryKey: ['stock'] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
      toast.success(data.message || 'Vente remise en brouillon — stock restauré')
    },
    onError: (err) => toast.error(getErrMsg(err)),
  })

  const annulerVente = useMutation({
    mutationFn: (id) => ventesAPI.annuler(id),
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ['ventes'] })
      qc.invalidateQueries({ queryKey: ['stock'] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
      toast.success(data.message || 'Vente annulée')
    },
    onError: (err) => toast.error(getErrMsg(err)),
  })

  const supprimerBrouillon = useMutation({
    mutationFn: (id) => ventesAPI.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['ventes'] })
      toast.success('Brouillon supprimé')
    },
    onError: (err) => toast.error(getErrMsg(err)),
  })

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Ventes</h1>
          <p className="page-subtitle">
            {nbValide} confirmée{nbValide > 1 ? 's' : ''} — {formatMontant(totalCA)}
            {nbDraft > 0 && ` · ${nbDraft} brouillon${nbDraft > 1 ? 's' : ''} en attente`}
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          <Icon name="plus" size={15} /> Nouvelle vente
        </button>
      </div>

      {/* Filtres */}
      <div className="filters">
        <div className="period-tabs">
          {['jour','semaine','mois','trimestre'].map(p => (
            <button key={p} className={`period-tab ${periode === p ? 'active' : ''}`} onClick={() => setPeriode(p)}>
              {p.charAt(0).toUpperCase() + p.slice(1)}
            </button>
          ))}
        </div>
        <select className="form-input" style={{ width: 170 }} value={filtreStatut} onChange={e => setFiltreStatut(e.target.value)}>
          <option value="">Tous les statuts</option>
          <option value="brouillon">Brouillons</option>
          <option value="validee">Confirmées</option>
          <option value="annulee">Annulées</option>
        </select>
        <div className="search-input-wrap" style={{ flex: 1, minWidth: 180 }}>
          <Icon name="search" size={14} />
          <input className="form-input" placeholder="Rechercher client, vendeur…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      {/* Table */}
      <div className="card" style={{ padding: 0 }}>
        <div className="table-wrap">
          {isLoading ? (
            <div className="loader"><div className="spinner" /></div>
          ) : filtered.length === 0 ? (
            <div className="empty-state">
              <Icon name="shoppingBag" size={36} />
              <p>Aucune vente pour cette période</p>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Date</th>
                  <th>Client</th>
                  <th>Vendeur</th>
                  <th>Articles</th>
                  <th>Règlement</th>
                  <th style={{ textAlign: 'right' }}>Montant</th>
                  <th>Statut</th>
                  <th style={{ width: 200 }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(v => {
                  const { label, cls } = statutVenteLabel(v.statut)
                  const busy = loadingId === v.id || confirmerVente.isPending || remettreEnBrouillon.isPending

                  return (
                    <tr
                      key={v.id}
                      style={{ cursor: 'pointer' }}
                      onClick={() => ouvrirEdit(v)}
                    >
                      <td style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-muted)' }}>#{v.id}</td>
                      <td style={{ fontSize: 13, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>{formatDate(v.cree_le)}</td>
                      <td style={{ fontWeight: 500 }}>{v.client || 'Anonyme'}</td>
                      <td style={{ color: 'var(--text-secondary)' }}>{v.vendeur}</td>
                      <td style={{ color: 'var(--text-muted)', fontSize: 13 }}>{v.lignes} art.</td>
                      <td><span className="badge badge-neutral">{modeReglementLabel(v.mode_reglement)}</span></td>
                      <td style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', fontWeight: 600, color: v.statut === 'annulee' ? 'var(--text-muted)' : 'var(--text-primary)' }}>
                        {formatMontant(v.montant_total)}
                      </td>
                      <td><span className={`badge ${cls}`}>{label}</span></td>
                      <td onClick={e => e.stopPropagation()}>
                        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                          {/* BROUILLON : confirmer, supprimer */}
                          {v.statut === 'brouillon' && <>
                            <button className="btn btn-primary btn-sm" disabled={busy}
                              onClick={() => confirmerVente.mutate(v.id)}>
                              <Icon name="checkCircle" size={12} /> Confirmer
                            </button>
                            <button className="btn btn-ghost btn-icon" disabled={busy}
                              onClick={() => supprimerBrouillon.mutate(v.id)}
                              style={{ color: 'var(--danger)' }} title="Supprimer">
                              <Icon name="trash" size={13} />
                            </button>
                          </>}

                          {/* VALIDÉE : remettre en brouillon, annuler */}
                          {v.statut === 'validee' && <>
                            <button className="btn btn-ghost btn-sm" disabled={busy}
                              onClick={() => remettreEnBrouillon.mutate(v.id)}>
                              <Icon name="refresh" size={12} /> Brouillon
                            </button>
                            <button className="btn btn-ghost btn-sm" disabled={busy}
                              onClick={() => annulerVente.mutate(v.id)}
                              style={{ color: 'var(--danger)' }}>
                              <Icon name="x" size={12} /> Annuler
                            </button>
                          </>}

                          {/* ANNULÉE : info seulement */}
                          {v.statut === 'annulee' && (
                            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>—</span>
                          )}

                          {loadingId === v.id && <span className="spinner" style={{ width: 14, height: 14, borderWidth: 2 }} />}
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

      {showModal  && <VenteModal onClose={() => setShowModal(false)} />}
      {editVente  && <VenteModal vente={editVente} onClose={() => setEditVente(null)} />}
    </div>
  )
}
