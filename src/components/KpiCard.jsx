import { Icon } from './Icons'
import { pctVariation } from '../utils'

export default function KpiCard({ label, value, prev, icon, accent = false, format = v => v }) {
  const delta = prev != null ? pctVariation(value, prev) : null

  return (
    <div className="card" style={{ position: 'relative', overflow: 'hidden' }}>
      {accent && (
        <div style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(135deg, var(--accent-light) 0%, transparent 60%)',
          pointerEvents: 'none',
        }}/>
      )}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 12 }}>
        <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          {label}
        </span>
        {icon && (
          <div style={{
            width: 32, height: 32, borderRadius: 8,
            background: accent ? 'var(--accent-light)' : 'var(--bg-input)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: accent ? 'var(--accent)' : 'var(--text-secondary)',
          }}>
            <Icon name={icon} size={15} />
          </div>
        )}
      </div>
      <div style={{ fontSize: 26, fontWeight: 600, lineHeight: 1.1, fontFamily: 'var(--font-mono)' }}>
        {format(value)}
      </div>
      {delta != null && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: 4,
          marginTop: 8, fontSize: 12,
          color: delta >= 0 ? 'var(--success)' : 'var(--danger)',
        }}>
          <Icon name={delta >= 0 ? 'arrowUp' : 'arrowDown'} size={12} />
          {Math.abs(delta).toFixed(1)}% vs mois précédent
        </div>
      )}
    </div>
  )
}
