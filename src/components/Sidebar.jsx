import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Icon } from './Icons'
import toast from 'react-hot-toast'

const navItems = [
  { to: '/',        icon: 'home',        label: 'Tableau de bord' },
  { to: '/ventes',  icon: 'shoppingBag', label: 'Ventes'          },
  { to: '/achats',  icon: 'truck',       label: 'Achats'          },
  { to: '/stock',   icon: 'package',     label: 'Stock'           },
]

export default function Sidebar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    toast.success('À bientôt !')
    navigate('/login')
  }

  return (
    <aside style={{
      position: 'fixed', left: 0, top: 0, bottom: 0,
      width: 'var(--sidebar-w)',
      background: 'var(--bg-sidebar)',
      display: 'flex', flexDirection: 'column',
      padding: '20px 0',
      zIndex: 100,
    }}>
      {/* Logo */}
      <div style={{ padding: '0 20px 24px', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 34, height: 34,
            background: 'var(--accent)',
            borderRadius: 8,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Icon name="store" size={17} style={{ color: '#fff' }} />
          </div>
          <div>
            <div style={{ color: '#F5F2ED', fontWeight: 600, fontSize: 14, lineHeight: 1.2 }}>Ma Boutique</div>
            <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: 11 }}>Dashboard</div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav style={{ flex: 1, padding: '16px 12px', display: 'flex', flexDirection: 'column', gap: 2 }}>
        {navItems.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            style={({ isActive }) => ({
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '9px 12px',
              borderRadius: 8,
              color: isActive ? '#F5F2ED' : 'rgba(200,195,187,0.65)',
              background: isActive ? 'rgba(196,98,45,0.22)' : 'transparent',
              fontWeight: isActive ? 500 : 400,
              fontSize: 14,
              transition: 'var(--transition)',
              textDecoration: 'none',
            })}
          >
            {({ isActive }) => (
              <>
                <Icon name={item.icon} size={17} style={{ opacity: isActive ? 1 : 0.7 }} />
                {item.label}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* User info + logout */}
      <div style={{ padding: '16px 12px', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 10,
          padding: '8px 12px', marginBottom: 4,
        }}>
          <div style={{
            width: 30, height: 30, borderRadius: '50%',
            background: 'rgba(196,98,45,0.3)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#C4622D', fontSize: 12, fontWeight: 600,
          }}>
            {user?.nom?.charAt(0).toUpperCase() ?? 'U'}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ color: '#F5F2ED', fontSize: 13, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {user?.nom}
            </div>
            <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: 11, textTransform: 'capitalize' }}>
              {user?.role}
            </div>
          </div>
        </div>
        <button
          onClick={handleLogout}
          style={{
            display: 'flex', alignItems: 'center', gap: 8,
            width: '100%', padding: '8px 12px',
            background: 'transparent', border: 'none',
            color: 'rgba(200,195,187,0.5)',
            borderRadius: 8, fontSize: 13,
            cursor: 'pointer', transition: 'var(--transition)',
          }}
          onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; e.currentTarget.style.color = '#F5F2ED' }}
          onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'rgba(200,195,187,0.5)' }}
        >
          <Icon name="logout" size={15} />
          Déconnexion
        </button>
      </div>
    </aside>
  )
}
