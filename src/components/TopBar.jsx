import { useLocation } from 'react-router-dom'
import { Icon } from './Icons'
import { MOCK_MODE } from '../api'

const titles = {
  '/':       { title: 'Tableau de bord', sub: "Vue d'ensemble de l'activité" },
  '/ventes': { title: 'Ventes',          sub: 'Historique et saisie des ventes'   },
  '/achats': { title: 'Achats',          sub: 'Commandes fournisseurs'             },
  '/stock':  { title: 'Stock',           sub: 'Gestion des articles et niveaux'   },
}

export default function TopBar({ alertCount = 0 }) {
  const { pathname } = useLocation()
  const info = titles[pathname] ?? { title: 'Dashboard', sub: '' }
  const today = new Date().toLocaleDateString('fr-CM', { weekday: 'long', day: 'numeric', month: 'long' })

  return (
    <header style={{
      height: 'var(--topbar-h)',
      background: 'var(--bg-card)',
      borderBottom: '1px solid var(--border)',
      display: 'flex', alignItems: 'center',
      padding: '0 32px',
      gap: 20,
      position: 'sticky', top: 0, zIndex: 50,
    }}>
      <div style={{ flex: 1 }}>
        <h1 style={{ fontSize: 17, fontWeight: 600 }}>{info.title}</h1>
        <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 1 }}>{info.sub}</p>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        {MOCK_MODE && (
          <span style={{
            background: 'var(--warning-bg)', color: 'var(--warning)',
            fontSize: 11, fontWeight: 500, padding: '3px 8px', borderRadius: 6,
          }}>
            Mode démo
          </span>
        )}

        <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{today}</span>

        {alertCount > 0 && (
          <div style={{ position: 'relative' }}>
            <button className="btn btn-ghost btn-icon" title="Alertes">
              <Icon name="bell" size={18} />
            </button>
            <span style={{
              position: 'absolute', top: 4, right: 4,
              width: 8, height: 8, borderRadius: '50%',
              background: 'var(--danger)', border: '2px solid var(--bg-card)',
            }}/>
          </div>
        )}
      </div>
    </header>
  )
}
