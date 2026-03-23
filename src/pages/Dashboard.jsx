import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts'
import { dashboardAPI, caisseAPI, retraitsAPI, depostsAPI, getErrMsg } from '../api'
import KpiCard from '../components/KpiCard'
import Modal from '../components/Modal'
import { Icon } from '../components/Icons'
import { formatMontant, formatMontantCourt, formatDate } from '../utils'
import toast from 'react-hot-toast'

const COLORS = ['#C4622D', '#E8A882', '#F0D4C4', '#A09990']

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background: 'var(--bg-sidebar)', borderRadius: 8, padding: '8px 14px', fontSize: 13, color: '#F5F2ED' }}>
      <div style={{ fontWeight: 500 }}>{label}</div>
      <div style={{ color: '#E8A882', fontFamily: 'var(--font-mono)' }}>{formatMontantCourt(payload[0].value)}</div>
    </div>
  )
}

// ─── Modal historique caisse complet ─────────────────────────────────────────
function HistoriqueCaisseModal({ onClose }) {
  const qc = useQueryClient()
  const [filtre, setFiltre] = useState('tous')
  const [showRetrait, setShowRetrait] = useState(false)
  const [showDepot,   setShowDepot]   = useState(false)

  const { data, isLoading } = useQuery({
    queryKey: ['caisse-historique'],
    queryFn:  () => caisseAPI.getHistorique({ limit: 200 }),
    refetchInterval: 30000,
  })

  const mouvements = (data?.mouvements || []).filter(m => filtre === 'tous' || m.type === filtre)

  const typeConfig = {
    vente:   { label: 'Vente',   color: 'var(--success)',  bg: 'var(--success-bg)',  icon: 'shoppingBag' },
    depot:   { label: 'Dépôt',   color: 'var(--success)',  bg: 'var(--success-bg)',  icon: 'arrowUp'     },
    achat:   { label: 'Achat',   color: 'var(--danger)',   bg: 'var(--danger-bg)',   icon: 'truck'       },
    retrait: { label: 'Retrait', color: 'var(--danger)',   bg: 'var(--danger-bg)',   icon: 'download'    },
  }

  return (
    <Modal title="Historique de caisse" onClose={onClose} maxWidth={700}
      footer={
        <div style={{ display: 'flex', gap: 8, width: '100%' }}>
          <button className="btn btn-outline btn-sm" onClick={() => setShowDepot(true)}>
            <Icon name="arrowUp" size={13} style={{ color: 'var(--success)' }} /> Dépôt
          </button>
          <button className="btn btn-outline btn-sm" onClick={() => setShowRetrait(true)}>
            <Icon name="download" size={13} style={{ color: 'var(--danger)' }} /> Retrait
          </button>
          <div style={{ flex: 1 }} />
          <button className="btn btn-outline" onClick={onClose}>Fermer</button>
        </div>
      }
    >
      {/* Solde résumé */}
      {data && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, marginBottom: 16 }}>
          {[
            { label: 'Solde total', val: data.solde, color: data.solde >= 0 ? 'var(--success)' : 'var(--danger)', bg: data.solde >= 0 ? 'var(--success-bg)' : 'var(--danger-bg)' },
            { label: 'Total entrées', val: data.total_credit, color: 'var(--success)', bg: 'var(--success-bg)' },
            { label: 'Total sorties', val: data.total_debit,  color: 'var(--danger)',  bg: 'var(--danger-bg)'  },
          ].map((item, i) => (
            <div key={i} style={{ textAlign: 'center', padding: '12px 8px', background: item.bg, borderRadius: 10 }}>
              <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginBottom: 4 }}>{item.label}</div>
              <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: 15, color: item.color }}>
                {i === 0 && data.solde >= 0 ? '+' : i === 0 ? '' : i === 1 ? '+' : '−'}
                {formatMontant(Math.abs(item.val))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Filtres */}
      <div className="period-tabs" style={{ marginBottom: 14, display: 'inline-flex' }}>
        {[
          { v: 'tous',    l: 'Tous' },
          { v: 'vente',   l: 'Ventes' },
          { v: 'depot',   l: 'Dépôts' },
          { v: 'achat',   l: 'Achats' },
          { v: 'retrait', l: 'Retraits' },
        ].map(f => (
          <button key={f.v} className={`period-tab ${filtre === f.v ? 'active' : ''}`} onClick={() => setFiltre(f.v)}>
            {f.l}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="loader"><div className="spinner" /></div>
      ) : mouvements.length === 0 ? (
        <div className="empty-state" style={{ padding: '24px' }}>
          <Icon name="clipboard" size={28} />
          <p>Aucun mouvement</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 400, overflowY: 'auto' }}>
          {mouvements.map((m, i) => {
            const cfg = typeConfig[m.type] || { label: m.type, color: 'var(--text-secondary)', bg: 'var(--bg-input)', icon: 'clipboard' }
            return (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', background: 'var(--bg-input)', borderRadius: 8 }}>
                <div style={{ width: 32, height: 32, borderRadius: 8, background: cfg.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Icon name={cfg.icon} size={14} style={{ color: cfg.color }} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 500, fontSize: 13, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{m.libelle}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{formatDate(m.cree_le)} · {m.operateur || '—'}</div>
                </div>
                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: 14, color: cfg.color }}>
                    {m.sens === 'credit' ? '+' : '−'}{formatMontant(m.montant)}
                  </div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', background: cfg.bg, color: cfg.color, padding: '1px 6px', borderRadius: 4, display: 'inline-block', marginTop: 2 }}>
                    {cfg.label}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {showRetrait && <RetraitModal onClose={() => { setShowRetrait(false); qc.invalidateQueries({ queryKey: ['caisse-historique'] }); qc.invalidateQueries({ queryKey: ['dashboard'] }) }} />}
      {showDepot   && <DepotModal   onClose={() => { setShowDepot(false);   qc.invalidateQueries({ queryKey: ['caisse-historique'] }); qc.invalidateQueries({ queryKey: ['dashboard'] }) }} />}
    </Modal>
  )
}

// ─── Modal retrait ────────────────────────────────────────────────────────────
function RetraitModal({ onClose }) {
  const qc = useQueryClient()
  const [montant, setMontant] = useState('')
  const [motif,   setMotif]   = useState('')

  const mutation = useMutation({
    mutationFn: () => retraitsAPI.create({ montant: Number(montant), motif }),
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ['dashboard'] })
      toast.success(data.message || 'Retrait enregistré')
      onClose()
    },
    onError: (err) => toast.error(getErrMsg(err)),
  })

  return (
    <Modal title="Retrait d'argent" onClose={onClose}
      footer={<>
        <button className="btn btn-outline" onClick={onClose}>Annuler</button>
        <button className="btn btn-primary" onClick={() => mutation.mutate()} disabled={!montant || !motif || mutation.isPending}>
          {mutation.isPending ? 'Enregistrement...' : `Retirer ${montant ? formatMontant(montant) : ''}`}
        </button>
      </>}
    >
      <div className="form-group">
        <label className="form-label">Montant (XAF) *</label>
        <input type="number" min="1" className="form-input" placeholder="5000" value={montant} onChange={e => setMontant(e.target.value)} autoFocus />
      </div>
      <div className="form-group">
        <label className="form-label">Motif *</label>
        <input className="form-input" placeholder="Courses, frais de livraison…" value={motif} onChange={e => setMotif(e.target.value)} />
      </div>
    </Modal>
  )
}

// ─── Modal dépôt ──────────────────────────────────────────────────────────────
function DepotModal({ onClose }) {
  const qc = useQueryClient()
  const [montant, setMontant] = useState('')
  const [motif,   setMotif]   = useState('')

  const mutation = useMutation({
    mutationFn: () => depostsAPI.create({ montant: Number(montant), motif }),
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ['dashboard'] })
      toast.success(data.message || 'Dépôt enregistré')
      onClose()
    },
    onError: (err) => toast.error(getErrMsg(err)),
  })

  return (
    <Modal title="Dépôt d'argent" onClose={onClose}
      footer={<>
        <button className="btn btn-outline" onClick={onClose}>Annuler</button>
        <button className="btn btn-primary" onClick={() => mutation.mutate()} disabled={!montant || !motif || mutation.isPending}>
          {mutation.isPending ? 'Enregistrement...' : `Déposer ${montant ? formatMontant(montant) : ''}`}
        </button>
      </>}
    >
      <div className="form-group">
        <label className="form-label">Montant (XAF) *</label>
        <input type="number" min="1" className="form-input" placeholder="50000" value={montant} onChange={e => setMontant(e.target.value)} autoFocus />
      </div>
      <div className="form-group">
        <label className="form-label">Motif *</label>
        <input className="form-input" placeholder="Apport personnel, remboursement…" value={motif} onChange={e => setMotif(e.target.value)} />
      </div>
    </Modal>
  )
}

// ─── Carte solde (cliquable) ──────────────────────────────────────────────────
function CarteSolde({ data, onClick, onRetrait, onDepot }) {
  const detail = data.solde_detail || {}
  const isNeg  = data.solde < 0

  return (
    <div
      className="card"
      onClick={onClick}
      style={{
        background: isNeg ? 'var(--danger-bg)' : undefined,
        borderColor: isNeg ? '#f5c6c2' : undefined,
        position: 'relative', overflow: 'hidden',
        cursor: 'pointer',
        transition: 'box-shadow 0.15s',
      }}
      onMouseEnter={e => e.currentTarget.style.boxShadow = 'var(--shadow-md)'}
      onMouseLeave={e => e.currentTarget.style.boxShadow = ''}
    >
      {!isNeg && <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg, var(--accent-light) 0%, transparent 55%)', pointerEvents: 'none' }} />}
      <div style={{ position: 'relative' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Solde caisse</span>
            <Icon name="eye" size={12} style={{ color: 'var(--text-muted)' }} />
          </div>
          <div style={{ display: 'flex', gap: 6 }} onClick={e => e.stopPropagation()}>
            <button className="btn btn-ghost btn-sm" style={{ fontSize: 12, gap: 4 }} onClick={onDepot}>
              <Icon name="arrowUp" size={12} style={{ color: 'var(--success)' }} /> Dépôt
            </button>
            <button className="btn btn-ghost btn-sm" style={{ fontSize: 12, gap: 4 }} onClick={onRetrait}>
              <Icon name="download" size={12} style={{ color: 'var(--danger)' }} /> Retrait
            </button>
          </div>
        </div>
        <div style={{ fontSize: 28, fontWeight: 700, fontFamily: 'var(--font-mono)', color: isNeg ? 'var(--danger)' : 'var(--text-primary)', marginBottom: 14 }}>
          {isNeg ? '−' : '+'}{formatMontant(Math.abs(data.solde))}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, fontSize: 12 }}>
          {[
            { label: '+ Ventes',   val: detail.ventes,   c: 'var(--success)' },
            { label: '+ Dépôts',   val: detail.depots,   c: 'var(--success)' },
            { label: '− Achats',   val: detail.achats,   c: 'var(--danger)'  },
            { label: '− Retraits', val: detail.retraits, c: 'var(--danger)'  },
          ].map((item, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 10px', background: 'rgba(0,0,0,0.04)', borderRadius: 6 }}>
              <span style={{ color: 'var(--text-secondary)' }}>{item.label}</span>
              <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 600, color: item.c }}>{formatMontantCourt(item.val || 0)}</span>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 10, fontSize: 11, color: 'var(--text-muted)', textAlign: 'center' }}>
          Cliquer pour voir l'historique complet
        </div>
      </div>
    </div>
  )
}

// ─── Page Dashboard ───────────────────────────────────────────────────────────
export default function Dashboard() {
  const [showCaisse,  setShowCaisse]  = useState(false)
  const [showRetrait, setShowRetrait] = useState(false)
  const [showDepot,   setShowDepot]   = useState(false)

  const { data, isLoading } = useQuery({
    queryKey: ['dashboard'],
    queryFn:  () => dashboardAPI.getResume(),
    refetchInterval: 1000 * 60 * 5,
  })

  if (isLoading) return <div className="loader"><div className="spinner" /></div>
  if (!data)     return null

  return (
    <div>
      {/* KPI — 3 cartes (ticket moyen supprimé) */}
      <div className="grid-3" style={{ marginBottom: 20 }}>
        <KpiCard label="CA du mois"   value={data.ca_mois}       prev={data.ca_mois_prev} icon="trendUp"     accent format={formatMontantCourt} />
        <KpiCard label="Marge brute"  value={data.marge_brute}                             icon="shoppingBag" format={v => `${formatMontantCourt(v)} (${data.taux_marge}%)`} />
        <KpiCard label="Ventes confirmées" value={data.nb_ventes_mois}                     icon="clipboard"   format={v => `${v} vente${v > 1 ? 's' : ''}`} />
      </div>

      {/* Brouillons en attente */}
      {data.brouillons_nb > 0 && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 18px', marginBottom: 20, background: 'var(--warning-bg)', border: '1px solid #ECD898', borderRadius: 'var(--radius-lg)', fontSize: 13 }}>
          <Icon name="alertTriangle" size={16} style={{ color: 'var(--warning)', flexShrink: 0 }} />
          <span style={{ flex: 1, color: 'var(--warning)', fontWeight: 500 }}>
            {data.brouillons_nb} vente{data.brouillons_nb > 1 ? 's' : ''} en brouillon — {formatMontant(data.brouillons_montant)} à confirmer
          </span>
          <a href="/ventes" style={{ fontSize: 12, color: 'var(--warning)', textDecoration: 'underline' }}>Voir les ventes →</a>
        </div>
      )}

      {/* Charts */}
      <div className="grid-2-1" style={{ marginBottom: 20 }}>
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <div>
              <div style={{ fontWeight: 600, fontSize: 15 }}>CA de la semaine</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>Total : {formatMontant(data.ca_hebdo.reduce((s, d) => s + d.ca, 0))}</div>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={data.ca_hebdo} barSize={28} margin={{ top: 0, right: 0, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis dataKey="jour" tick={{ fontSize: 12, fill: 'var(--text-muted)', fontFamily: 'var(--font)' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }} axisLine={false} tickLine={false} tickFormatter={v => v >= 1000 ? v/1000+'k' : v} />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'var(--bg-input)' }} />
              <Bar dataKey="ca" fill="var(--accent)" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 16 }}>Règlements</div>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 12 }}>
            <PieChart width={160} height={130}>
              <Pie data={data.repartition_reglement} dataKey="montant" cx={80} cy={65} innerRadius={42} outerRadius={62} paddingAngle={3}>
                {data.repartition_reglement.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
            </PieChart>
          </div>
          {data.repartition_reglement.map((r, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, marginBottom: 6 }}>
              <div style={{ width: 8, height: 8, borderRadius: 2, background: COLORS[i], flexShrink: 0 }} />
              <span style={{ flex: 1, color: 'var(--text-secondary)' }}>{r.mode}</span>
              <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 500 }}>{r.pct}%</span>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom */}
      <div className="grid-2">
        {/* Top articles */}
        <div className="card">
          <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 16 }}>Top 5 articles ce mois</div>
          {data.top_articles.length === 0 ? (
            <div style={{ fontSize: 13, color: 'var(--text-muted)', textAlign: 'center', padding: '16px 0' }}>Aucune vente confirmée ce mois</div>
          ) : data.top_articles.map((a, i) => {
            const maxCa = data.top_articles[0]?.ca || 1
            return (
              <div key={i} style={{ marginBottom: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 5 }}>
                  <span style={{ fontWeight: 500 }}>{a.nom}</span>
                  <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)', fontSize: 12 }}>{a.ventes} · {formatMontantCourt(a.ca)}</span>
                </div>
                <div style={{ height: 5, background: 'var(--bg-input)', borderRadius: 3, overflow: 'hidden' }}>
                  <div style={{ width: Math.round((a.ca / maxCa) * 100)+'%', height: '100%', background: 'var(--accent)', borderRadius: 3, opacity: 1 - i * 0.12 }} />
                </div>
              </div>
            )
          })}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Solde cliquable */}
          <CarteSolde
            data={data}
            onClick={() => setShowCaisse(true)}
            onRetrait={() => setShowRetrait(true)}
            onDepot={() => setShowDepot(true)}
          />

          {/* Stock */}
          <div className="card">
            <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 12 }}>Stock & créances</div>
            <div style={{ display: 'flex', gap: 10 }}>
              {[
                { val: data.ruptures,                       label: 'Rupture(s)',  danger: data.ruptures > 0  },
                { val: data.stock_bas,                      label: 'Stock bas',   warn:   data.stock_bas > 0 },
                { val: formatMontantCourt(data.creances),   label: 'Créances',    info:   true               },
              ].map((item, i) => (
                <div key={i} style={{ flex: 1, textAlign: 'center', borderRadius: 8, padding: '12px 6px',
                  background: item.danger ? 'var(--danger-bg)' : item.warn ? 'var(--warning-bg)' : item.info ? 'var(--info-bg)' : 'var(--bg-input)' }}>
                  <div style={{ fontSize: 20, fontWeight: 700, fontFamily: 'var(--font-mono)',
                    color: item.danger ? 'var(--danger)' : item.warn ? 'var(--warning)' : item.info ? 'var(--info)' : 'var(--text-primary)' }}>
                    {item.val}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 2 }}>{item.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {showCaisse  && <HistoriqueCaisseModal onClose={() => setShowCaisse(false)} />}
      {showRetrait && <RetraitModal          onClose={() => setShowRetrait(false)} />}
      {showDepot   && <DepotModal            onClose={() => setShowDepot(false)} />}
    </div>
  )
}
