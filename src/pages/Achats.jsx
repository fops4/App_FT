import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { achatsAPI, stockAPI, getErrMsg } from '../api'
import { Icon } from '../components/Icons'
import Modal from '../components/Modal'
import { formatMontant, formatDateCourte, formatDate, statutCommandeLabel } from '../utils'
import toast from 'react-hot-toast'

// ─── Modal commande (créer / modifier) ───────────────────────────────────────
function CommandeModal({ commande = null, onClose }) {
  const qc = useQueryClient(); const isEdit = !!commande
  const { data: fournisseurs = [] } = useQuery({ queryKey: ['fournisseurs'], queryFn: () => achatsAPI.getFournisseurs() })
  const { data: articles = [] }     = useQuery({ queryKey: ['stock'],        queryFn: () => stockAPI.getAll() })
  const [fournisseurId, setFournisseurId] = useState(commande?.fournisseur_id || '')
  const [dateAttendue,  setDateAttendue]  = useState(commande?.date_attendue?.slice(0,10) || '')
  const [note,          setNote]          = useState(commande?.note || '')
  const [lignes, setLignes] = useState(
    isEdit && commande.lignes?.length
      ? commande.lignes.map(l => ({ article_id: l.article_id || '', quantite_cmd: l.quantite_cmd, prix_unit: l.prix_unit }))
      : [{ article_id: '', quantite_cmd: 1, prix_unit: 0 }]
  )
  const addLigne    = () => setLignes(l => [...l, { article_id: '', quantite_cmd: 1, prix_unit: 0 }])
  const removeLigne = i  => setLignes(l => l.filter((_, j) => j !== i))
  const updateLigne = (i, f, v) => {
    setLignes(prev => {
      const n = [...prev]; n[i] = { ...n[i], [f]: v }
      if (f === 'article_id') { const a = articles.find(x => x.id === Number(v)); if (a) n[i].prix_unit = a.prix_achat }
      return n
    })
  }
  const lignesValides = lignes.filter(l => l.article_id)
  const total = lignesValides.reduce((s, l) => s + Number(l.prix_unit) * Number(l.quantite_cmd), 0)
  const payload = { fournisseur_id: fournisseurId || null, date_attendue: dateAttendue || null, note, lignes: lignesValides }
  const mutation = useMutation({
    mutationFn: () => isEdit ? achatsAPI.updateCommande(commande.id, payload) : achatsAPI.createCommande(payload),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['commandes'] }); toast.success(isEdit ? 'Commande mise à jour' : 'Commande créée en brouillon'); onClose() },
    onError: (err) => toast.error(getErrMsg(err)),
  })
  return (
    <Modal title={isEdit ? `Modifier commande #${commande.id}` : 'Nouvelle commande'} onClose={onClose} maxWidth={640}
      footer={<>
        <button className="btn btn-outline" onClick={onClose}>Annuler</button>
        <button className="btn btn-primary" onClick={() => mutation.mutate()} disabled={!lignesValides.length || mutation.isPending}>
          {mutation.isPending ? 'Enregistrement...' : `${isEdit ? 'Mettre à jour' : 'Créer'} — ${formatMontant(total)}`}
        </button>
      </>}
    >
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
        <div className="form-group"><label className="form-label">Fournisseur</label>
          <select className="form-input" value={fournisseurId} onChange={e => setFournisseurId(e.target.value)}>
            <option value="">— Sélectionner —</option>
            {fournisseurs.map(f => <option key={f.id} value={f.id}>{f.nom}</option>)}
          </select>
        </div>
        <div className="form-group"><label className="form-label">Date attendue</label>
          <input type="date" className="form-input" value={dateAttendue} onChange={e => setDateAttendue(e.target.value)} />
        </div>
      </div>
      <div className="form-group"><label className="form-label">Note</label>
        <input className="form-input" placeholder="Instructions…" value={note} onChange={e => setNote(e.target.value)} />
      </div>
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
          <label className="form-label" style={{ margin: 0 }}>Articles</label>
          <button className="btn btn-ghost btn-sm" onClick={addLigne}><Icon name="plus" size={13} /> Ligne</button>
        </div>
        {lignes.map((l, i) => (
          <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 80px 120px 32px', gap: 6, marginBottom: 8 }}>
            <select className="form-input" value={l.article_id} onChange={e => updateLigne(i, 'article_id', e.target.value)}>
              <option value="">— Article —</option>
              {articles.map(a => <option key={a.id} value={a.id}>{a.nom} ({a.stock_actuel})</option>)}
            </select>
            <input type="number" min="1" className="form-input" value={l.quantite_cmd} onChange={e => updateLigne(i, 'quantite_cmd', e.target.value)} placeholder="Qté" />
            <input type="number" min="0" className="form-input" value={l.prix_unit} onChange={e => updateLigne(i, 'prix_unit', e.target.value)} placeholder="Prix achat" />
            <button className="btn btn-ghost btn-icon" onClick={() => removeLigne(i)} style={{ padding: 6 }}>
              <Icon name="x" size={14} style={{ color: 'var(--danger)' }} />
            </button>
          </div>
        ))}
        <div style={{ padding: '10px 14px', background: 'var(--bg-input)', borderRadius: 8, display: 'flex', justifyContent: 'space-between', fontWeight: 600 }}>
          <span>Total</span><span style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent)' }}>{formatMontant(total)}</span>
        </div>
      </div>
    </Modal>
  )
}

// ─── Modal réception ─────────────────────────────────────────────────────────
function ReceptionModal({ commande, onClose }) {
  const qc = useQueryClient()
  const [lignesRecues, setLignesRecues] = useState(
    (commande.lignes || []).map(l => ({ ligne_id: l.id, quantite_recue: l.quantite_cmd - l.quantite_recue }))
  )
  const mutation = useMutation({
    mutationFn: () => achatsAPI.recevoirCommande(commande.id, { lignes_recues: lignesRecues }),
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ['commandes'] }); qc.invalidateQueries({ queryKey: ['stock'] }); qc.invalidateQueries({ queryKey: ['dashboard'] })
      toast.success(data.message || 'Réception enregistrée'); onClose()
    },
    onError: (err) => toast.error(getErrMsg(err)),
  })
  return (
    <Modal title={`Réceptionner — commande #${commande.id}`} onClose={onClose}
      footer={<><button className="btn btn-outline" onClick={onClose}>Annuler</button>
        <button className="btn btn-primary" onClick={() => mutation.mutate()} disabled={mutation.isPending}>
          {mutation.isPending ? 'Enregistrement...' : 'Valider la réception'}
        </button></>}
    >
      {(commande.lignes || []).map((l, i) => (
        <div key={l.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', background: 'var(--bg-input)', borderRadius: 8, marginBottom: 8 }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 500, fontSize: 14 }}>{l.article_nom}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Commandé : {l.quantite_cmd} · Reçu : {l.quantite_recue}</div>
          </div>
          <input type="number" min="0" max={l.quantite_cmd - l.quantite_recue} className="form-input" style={{ width: 90 }}
            value={lignesRecues[i]?.quantite_recue ?? 0}
            onChange={e => { const n = [...lignesRecues]; n[i] = { ...n[i], quantite_recue: Number(e.target.value) }; setLignesRecues(n) }}
          />
        </div>
      ))}
    </Modal>
  )
}

// ─── Modal fournisseur (créer / modifier) ─────────────────────────────────────
function FournisseurModal({ fournisseur = null, onClose }) {
  const qc = useQueryClient(); const isEdit = !!fournisseur
  const [form, setForm] = useState({
    nom: fournisseur?.nom || '', telephone: fournisseur?.telephone || '',
    email: fournisseur?.email || '', adresse: fournisseur?.adresse || '',
    delai_livraison: fournisseur?.delai_livraison || 3,
    conditions_paiement: fournisseur?.conditions_paiement || '',
  })
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  const mutation = useMutation({
    mutationFn: () => isEdit ? achatsAPI.updateFournisseur(fournisseur.id, form) : achatsAPI.createFournisseur(form),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['fournisseurs'] }); toast.success(isEdit ? 'Fournisseur mis à jour' : 'Fournisseur créé'); onClose() },
    onError: (err) => toast.error(getErrMsg(err)),
  })
  return (
    <Modal title={isEdit ? `Modifier — ${fournisseur.nom}` : 'Nouveau fournisseur'} onClose={onClose}
      footer={<><button className="btn btn-outline" onClick={onClose}>Annuler</button>
        <button className="btn btn-primary" onClick={() => mutation.mutate()} disabled={!form.nom || mutation.isPending}>
          {mutation.isPending ? 'Enregistrement...' : 'Enregistrer'}
        </button></>}
    >
      <div className="form-group"><label className="form-label">Nom *</label><input className="form-input" value={form.nom} onChange={e => set('nom', e.target.value)} /></div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
        <div className="form-group"><label className="form-label">Téléphone</label><input className="form-input" value={form.telephone} onChange={e => set('telephone', e.target.value)} /></div>
        <div className="form-group"><label className="form-label">Email</label><input type="email" className="form-input" value={form.email} onChange={e => set('email', e.target.value)} /></div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
        <div className="form-group"><label className="form-label">Délai livraison (jours)</label><input type="number" min="1" className="form-input" value={form.delai_livraison} onChange={e => set('delai_livraison', e.target.value)} /></div>
        <div className="form-group"><label className="form-label">Conditions paiement</label><input className="form-input" value={form.conditions_paiement} onChange={e => set('conditions_paiement', e.target.value)} /></div>
      </div>
      <div className="form-group"><label className="form-label">Adresse</label><input className="form-input" value={form.adresse} onChange={e => set('adresse', e.target.value)} /></div>
    </Modal>
  )
}

// ─── Modal client (créer / modifier) ─────────────────────────────────────────
function ClientModal({ client = null, onClose }) {
  const qc = useQueryClient(); const isEdit = !!client
  const [form, setForm] = useState({
    nom: client?.nom || '', telephone: client?.telephone || '',
    email: client?.email || '', plafond_credit: client?.plafond_credit || 0,
  })
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  const mutation = useMutation({
    mutationFn: () => isEdit ? achatsAPI.updateClient(client.id, form) : achatsAPI.createClient(form),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['clients'] }); toast.success(isEdit ? 'Client mis à jour' : 'Client créé'); onClose() },
    onError: (err) => toast.error(getErrMsg(err)),
  })
  return (
    <Modal title={isEdit ? `Modifier — ${client.nom}` : 'Nouveau client'} onClose={onClose}
      footer={<><button className="btn btn-outline" onClick={onClose}>Annuler</button>
        <button className="btn btn-primary" onClick={() => mutation.mutate()} disabled={!form.nom || mutation.isPending}>
          {mutation.isPending ? 'Enregistrement...' : 'Enregistrer'}
        </button></>}
    >
      <div className="form-group"><label className="form-label">Nom *</label><input className="form-input" value={form.nom} onChange={e => set('nom', e.target.value)} /></div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
        <div className="form-group"><label className="form-label">Téléphone</label><input className="form-input" value={form.telephone} onChange={e => set('telephone', e.target.value)} /></div>
        <div className="form-group"><label className="form-label">Email</label><input type="email" className="form-input" value={form.email} onChange={e => set('email', e.target.value)} /></div>
      </div>
      <div className="form-group"><label className="form-label">Plafond de crédit (XAF)</label>
        <input type="number" min="0" className="form-input" value={form.plafond_credit} onChange={e => set('plafond_credit', e.target.value)} placeholder="0 = pas de crédit" />
      </div>
    </Modal>
  )
}

// ─── Modal paiement client ────────────────────────────────────────────────────
function PaiementModal({ client, onClose }) {
  const qc = useQueryClient()
  const [montant, setMontant] = useState('')
  const mutation = useMutation({
    mutationFn: () => achatsAPI.paiementClient(client.id, Number(montant)),
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ['clients'] })
      toast.success(`Paiement enregistré — Nouveau solde : ${formatMontant(data.solde_actuel)}`)
      onClose()
    },
    onError: (err) => toast.error(getErrMsg(err)),
  })
  return (
    <Modal title={`Paiement — ${client.nom}`} onClose={onClose}
      footer={<><button className="btn btn-outline" onClick={onClose}>Annuler</button>
        <button className="btn btn-primary" onClick={() => mutation.mutate()} disabled={!montant || mutation.isPending}>
          Valider le paiement
        </button></>}
    >
      <div style={{ padding: '10px 14px', background: 'var(--danger-bg)', borderRadius: 8, marginBottom: 4, fontSize: 13 }}>
        Solde dû actuel : <strong style={{ fontFamily: 'var(--font-mono)', color: 'var(--danger)' }}>{formatMontant(client.solde_du)}</strong>
      </div>
      <div className="form-group"><label className="form-label">Montant reçu (XAF)</label>
        <input type="number" min="1" max={client.solde_du} className="form-input" placeholder="Montant encaissé"
          value={montant} onChange={e => setMontant(e.target.value)} autoFocus />
      </div>
    </Modal>
  )
}

// ─── Page Achats ──────────────────────────────────────────────────────────────
export default function Achats() {
  const qc = useQueryClient()
  const [onglet,         setOnglet]         = useState('commandes')
  const [showCommande,   setShowCommande]   = useState(false)
  const [editCommande,   setEditCommande]   = useState(null)
  const [editFournisseur,setEditFournisseur]= useState(null)
  const [showFournisseur,setShowFournisseur]= useState(false)
  const [editClient,     setEditClient]     = useState(null)
  const [showClient,     setShowClient]     = useState(false)
  const [paiementClient, setPaiementClient] = useState(null)
  const [receptionCmd,   setReceptionCmd]   = useState(null)
  const [periodeCmd,     setPeriodeCmd]     = useState('mois')
  const [filtreStatut,   setFiltreStatut]   = useState('')
  const [searchClient,   setSearchClient]   = useState('')
  const [loadingId,      setLoadingId]      = useState(null)

  const { data: commandesData, isLoading: loadingCmd } = useQuery({
    queryKey: ['commandes', periodeCmd, filtreStatut],
    queryFn:  () => achatsAPI.getCommandes({ periode: periodeCmd, statut: filtreStatut || undefined }),
  })
  const { data: fournisseurs = [], isLoading: loadingF } = useQuery({
    queryKey: ['fournisseurs'], queryFn: () => achatsAPI.getFournisseurs(),
  })
  const { data: clients = [], isLoading: loadingC } = useQuery({
    queryKey: ['clients', searchClient],
    queryFn:  () => achatsAPI.getClients({ search: searchClient || undefined }),
  })

  const commandes = commandesData?.data ?? []

  const ouvrirEdit = async (c) => {
    setLoadingId(c.id)
    try { const d = await achatsAPI.getCommande(c.id); setEditCommande(d) }
    catch (err) { toast.error(getErrMsg(err)) }
    finally { setLoadingId(null) }
  }

  const ouvrirReception = async (c) => {
    setLoadingId(c.id)
    try { const d = await achatsAPI.getCommande(c.id); setReceptionCmd(d) }
    catch (err) { toast.error(getErrMsg(err)) }
    finally { setLoadingId(null) }
  }

  const changerStatut = useMutation({
    mutationFn: ({ id, statut }) => achatsAPI.updateStatut(id, statut),
    onSuccess: (_, v) => { qc.invalidateQueries({ queryKey: ['commandes'] }); toast.success(`Commande ${v.statut === 'envoyee' ? 'envoyée' : 'remise en brouillon'}`) },
    onError: (err) => toast.error(getErrMsg(err)),
  })

  const supprimerCmd = useMutation({
    mutationFn: (id) => achatsAPI.deleteCommande(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['commandes'] }); toast.success('Commande supprimée') },
    onError: (err) => toast.error(getErrMsg(err)),
  })

  const supprimerFournisseur = useMutation({
    mutationFn: (id) => achatsAPI.deleteFournisseur(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['fournisseurs'] }); toast.success('Fournisseur archivé') },
    onError: (err) => toast.error(getErrMsg(err)),
  })

  const supprimerClient = useMutation({
    mutationFn: (id) => achatsAPI.deleteClient(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['clients'] }); toast.success('Client archivé') },
    onError: (err) => toast.error(getErrMsg(err)),
  })

  const totalCreances = clients.reduce((s, c) => s + Number(c.solde_du), 0)

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Achats</h1>
          <p className="page-subtitle">Commandes, fournisseurs et clients en compte</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          {onglet === 'commandes'    && <button className="btn btn-primary" onClick={() => setShowCommande(true)}><Icon name="plus" size={15} /> Nouvelle commande</button>}
          {onglet === 'fournisseurs' && <button className="btn btn-primary" onClick={() => setShowFournisseur(true)}><Icon name="plus" size={15} /> Fournisseur</button>}
          {onglet === 'clients'      && <button className="btn btn-primary" onClick={() => setShowClient(true)}><Icon name="plus" size={15} /> Client</button>}
        </div>
      </div>

      <div className="period-tabs" style={{ marginBottom: 20, display: 'inline-flex' }}>
        <button className={`period-tab ${onglet === 'commandes'    ? 'active' : ''}`} onClick={() => setOnglet('commandes')}>Commandes</button>
        <button className={`period-tab ${onglet === 'fournisseurs' ? 'active' : ''}`} onClick={() => setOnglet('fournisseurs')}>Fournisseurs</button>
        <button className={`period-tab ${onglet === 'clients'      ? 'active' : ''}`} onClick={() => setOnglet('clients')}>
          Clients {totalCreances > 0 && <span className="badge badge-danger" style={{ marginLeft: 6, fontSize: 10 }}>{formatMontant(totalCreances)}</span>}
        </button>
      </div>

      {/* ── COMMANDES ── */}
      {onglet === 'commandes' && <>
        <div className="filters">
          <div className="period-tabs">
            {['mois','trimestre','annee'].map(p => (
              <button key={p} className={`period-tab ${periodeCmd === p ? 'active' : ''}`} onClick={() => setPeriodeCmd(p)}>
                {p.charAt(0).toUpperCase() + p.slice(1)}
              </button>
            ))}
          </div>
          <select className="form-input" style={{ width: 190 }} value={filtreStatut} onChange={e => setFiltreStatut(e.target.value)}>
            <option value="">Tous les statuts</option>
            <option value="brouillon">Brouillon</option>
            <option value="envoyee">Envoyée</option>
            <option value="partielle">Partiellement reçue</option>
            <option value="recue">Reçue</option>
            <option value="annulee">Annulée</option>
          </select>
        </div>
        <div className="card" style={{ padding: 0 }}>
          <div className="table-wrap">
            {loadingCmd ? <div className="loader"><div className="spinner" /></div>
            : commandes.length === 0 ? <div className="empty-state"><Icon name="truck" size={36} /><p>Aucune commande</p></div>
            : <table>
                <thead><tr><th>#</th><th>Fournisseur</th><th>Articles</th><th>Date attendue</th><th>Créée le</th><th style={{ textAlign:'right' }}>Montant</th><th>Statut</th><th style={{ width:180 }}>Actions</th></tr></thead>
                <tbody>
                  {commandes.map(c => {
                    const { label, cls } = statutCommandeLabel(c.statut)
                    const enRetard = c.date_attendue && !['recue','annulee'].includes(c.statut) && new Date(c.date_attendue) < new Date()
                    const busy = loadingId === c.id
                    return (
                      <tr key={c.id} style={{ cursor: 'pointer' }} onClick={() => ouvrirEdit(c)}>
                        <td style={{ fontFamily:'var(--font-mono)', fontSize:12, color:'var(--text-muted)' }}>#{c.id}</td>
                        <td style={{ fontWeight:500 }}>{c.fournisseur || '—'}</td>
                        <td style={{ fontSize:13, color:'var(--text-muted)' }}>{c.nb_lignes} art.</td>
                        <td><span style={{ fontSize:13, color: enRetard ? 'var(--danger)' : 'var(--text-secondary)' }}>{c.date_attendue ? formatDateCourte(c.date_attendue) : '—'}{enRetard && ' ⚠'}</span></td>
                        <td style={{ fontSize:13, color:'var(--text-muted)' }}>{formatDateCourte(c.cree_le)}</td>
                        <td style={{ textAlign:'right', fontFamily:'var(--font-mono)', fontWeight:600 }}>{formatMontant(c.montant_total)}</td>
                        <td><span className={`badge ${cls}`}>{label}</span></td>
                        <td onClick={e => e.stopPropagation()}>
                          <div style={{ display:'flex', gap:4, flexWrap:'wrap' }}>
                            {c.statut === 'brouillon' && <>
                              <button className="btn btn-outline btn-sm" disabled={busy} onClick={() => changerStatut.mutate({ id: c.id, statut: 'envoyee' })}><Icon name="truck" size={12} /> Envoyer</button>
                              <button className="btn btn-ghost btn-icon" onClick={() => supprimerCmd.mutate(c.id)} style={{ color:'var(--danger)' }} title="Supprimer"><Icon name="trash" size={13} /></button>
                            </>}
                            {c.statut === 'envoyee' && <>
                              <button className="btn btn-outline btn-sm" disabled={busy} onClick={() => ouvrirReception(c)}>{busy ? <span className="spinner" style={{ width:12, height:12, borderWidth:2 }}/> : <><Icon name="checkCircle" size={12} /> Réceptionner</>}</button>
                              <button className="btn btn-ghost btn-sm" onClick={() => changerStatut.mutate({ id: c.id, statut: 'brouillon' })}><Icon name="refresh" size={12} /> Brouillon</button>
                            </>}
                            {c.statut === 'partielle' && (
                              <button className="btn btn-outline btn-sm" disabled={busy} onClick={() => ouvrirReception(c)}>{busy ? <span className="spinner" style={{ width:12, height:12, borderWidth:2 }}/> : <><Icon name="checkCircle" size={12} /> Compléter</>}</button>
                            )}
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>}
          </div>
        </div>
      </>}

      {/* ── FOURNISSEURS ── */}
      {onglet === 'fournisseurs' && (
        <div className="card" style={{ padding: 0 }}>
          <div className="table-wrap">
            {loadingF ? <div className="loader"><div className="spinner" /></div>
            : fournisseurs.length === 0 ? <div className="empty-state"><Icon name="truck" size={36} /><p>Aucun fournisseur</p></div>
            : <table>
                <thead><tr><th>Nom</th><th>Téléphone</th><th>Email</th><th>Délai</th><th>Conditions</th><th style={{ textAlign:'right' }}>Total achats</th><th>Commandes</th><th style={{ width:90 }}></th></tr></thead>
                <tbody>
                  {fournisseurs.map(f => (
                    <tr key={f.id} style={{ cursor:'pointer' }} onClick={() => setEditFournisseur(f)}>
                      <td style={{ fontWeight:500 }}>{f.nom}</td>
                      <td style={{ fontFamily:'var(--font-mono)', fontSize:13 }}>{f.telephone || '—'}</td>
                      <td style={{ fontSize:13, color:'var(--text-secondary)' }}>{f.email || '—'}</td>
                      <td><span className="badge badge-info">{f.delai_livraison}j</span></td>
                      <td style={{ fontSize:13, color:'var(--text-muted)' }}>{f.conditions_paiement || '—'}</td>
                      <td style={{ textAlign:'right', fontFamily:'var(--font-mono)', fontWeight:500 }}>{formatMontant(f.total_achats)}</td>
                      <td style={{ color:'var(--text-muted)', fontSize:13 }}>{f.nb_commandes}</td>
                      <td onClick={e => e.stopPropagation()}>
                        <div style={{ display:'flex', gap:4 }}>
                          <button className="btn btn-ghost btn-icon" onClick={() => setEditFournisseur(f)} title="Modifier"><Icon name="edit" size={13} /></button>
                          <button className="btn btn-ghost btn-icon" onClick={() => supprimerFournisseur.mutate(f.id)} style={{ color:'var(--danger)' }} title="Archiver"><Icon name="trash" size={13} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>}
          </div>
        </div>
      )}

      {/* ── CLIENTS ── */}
      {onglet === 'clients' && <>
        <div className="filters">
          <div className="search-input-wrap" style={{ width: 280 }}>
            <Icon name="search" size={14} />
            <input className="form-input" placeholder="Rechercher un client…" value={searchClient} onChange={e => setSearchClient(e.target.value)} />
          </div>
        </div>
        <div className="card" style={{ padding: 0 }}>
          <div className="table-wrap">
            {loadingC ? <div className="loader"><div className="spinner" /></div>
            : clients.length === 0 ? <div className="empty-state"><Icon name="user" size={36} /><p>Aucun client</p></div>
            : <table>
                <thead><tr><th>Nom</th><th>Téléphone</th><th>Email</th><th style={{ textAlign:'right' }}>Plafond crédit</th><th style={{ textAlign:'right' }}>Solde dû</th><th style={{ width:140 }}></th></tr></thead>
                <tbody>
                  {clients.map(c => (
                    <tr key={c.id} style={{ cursor:'pointer' }} onClick={() => setEditClient(c)}>
                      <td style={{ fontWeight:500 }}>{c.nom}</td>
                      <td style={{ fontFamily:'var(--font-mono)', fontSize:13 }}>{c.telephone || '—'}</td>
                      <td style={{ fontSize:13, color:'var(--text-secondary)' }}>{c.email || '—'}</td>
                      <td style={{ textAlign:'right', fontFamily:'var(--font-mono)', fontSize:13 }}>{formatMontant(c.plafond_credit)}</td>
                      <td style={{ textAlign:'right', fontFamily:'var(--font-mono)', fontWeight:600, color: c.solde_du > 0 ? 'var(--danger)' : 'var(--success)' }}>
                        {c.solde_du > 0 ? formatMontant(c.solde_du) : '—'}
                      </td>
                      <td onClick={e => e.stopPropagation()}>
                        <div style={{ display:'flex', gap:4 }}>
                          {c.solde_du > 0 && (
                            <button className="btn btn-outline btn-sm" onClick={() => setPaiementClient(c)} title="Encaisser">
                              <Icon name="checkCircle" size={12} /> Paiement
                            </button>
                          )}
                          <button className="btn btn-ghost btn-icon" onClick={() => setEditClient(c)} title="Modifier"><Icon name="edit" size={13} /></button>
                          <button className="btn btn-ghost btn-icon" onClick={() => supprimerClient.mutate(c.id)} style={{ color:'var(--danger)' }} title="Archiver"><Icon name="trash" size={13} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>}
          </div>
        </div>
      </>}

      {showCommande    && <CommandeModal   onClose={() => setShowCommande(false)} />}
      {editCommande    && <CommandeModal   commande={editCommande}    onClose={() => setEditCommande(null)} />}
      {showFournisseur && <FournisseurModal onClose={() => setShowFournisseur(false)} />}
      {editFournisseur && <FournisseurModal fournisseur={editFournisseur} onClose={() => setEditFournisseur(null)} />}
      {showClient      && <ClientModal     onClose={() => setShowClient(false)} />}
      {editClient      && <ClientModal     client={editClient}        onClose={() => setEditClient(null)} />}
      {paiementClient  && <PaiementModal   client={paiementClient}    onClose={() => setPaiementClient(null)} />}
      {receptionCmd    && <ReceptionModal  commande={receptionCmd}    onClose={() => setReceptionCmd(null)} />}
    </div>
  )
}
