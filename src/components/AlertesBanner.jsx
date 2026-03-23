import { useQuery } from '@tanstack/react-query'
import { dashboardAPI } from '../api'
import { Icon } from './Icons'

export default function AlertesBanner() {
  const { data: alertes = [] } = useQuery({
    queryKey: ['alertes'],
    queryFn: () => dashboardAPI.getAlertes().then(d => d),
    refetchInterval: 1000 * 60 * 5,
  })

  if (!alertes.length) return null

  return (
    <div style={{
      display: 'flex', gap: 8, flexWrap: 'wrap',
      padding: '12px 32px',
      background: 'var(--warning-bg)',
      borderBottom: '1px solid #ECD898',
    }}>
      <Icon name="alertTriangle" size={15} style={{ color: 'var(--warning)', flexShrink: 0, marginTop: 2 }} />
      {alertes.map(a => (
        <span key={a.id} style={{
          fontSize: 13, color: 'var(--warning)',
          background: 'rgba(160,112,32,0.1)',
          padding: '2px 8px', borderRadius: 5,
        }}>
          {a.message}
        </span>
      ))}
    </div>
  )
}
