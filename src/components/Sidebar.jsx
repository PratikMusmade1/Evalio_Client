import { useAuth } from '../context/AuthContext'

const DOMAIN_COLORS = {
  cognitive: 'var(--cognitive)',
  affective: 'var(--affective)',
  psychomotor: 'var(--psychomotor)'
}

export default function Sidebar({ activePage, setActivePage, history, onSelectHistory }) {
  const { user, logout } = useAuth()

  const navItems = [
    { key: 'upload', icon: '↑', label: 'Upload Document' },
    { key: 'charts', icon: '◎', label: 'View Charts' },
    { key: 'verbs', icon: '≡', label: 'Sentence Analysis' },
    { key: 'about', icon: 'i', label: 'About Analysis' }
  ]

  return (
    <div style={{
      width: 220, minHeight: '100vh', background: 'var(--bg-secondary)',
      borderRight: '1px solid var(--border)', display: 'flex',
      flexDirection: 'column', flexShrink: 0
    }}>
      {/* Logo */}
      <div style={{
        padding: '20px 16px 16px', borderBottom: '1px solid var(--border)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
          <div style={{
            width: 30, height: 30, borderRadius: 8,
            background: 'linear-gradient(135deg, #4f8ef7, #6c63ff)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 14, fontWeight: 700, color: 'white', flexShrink: 0
          }}>E</div>
          <span style={{ fontSize: 16, fontWeight: 700 }}>Evalio</span>
        </div>
        <p style={{ fontSize: 10, color: 'var(--text-muted)', paddingLeft: 40 }}>
          A Research Paper Analysis Tool
        </p>
      </div>

      {/* Nav */}
      <div style={{ padding: '12px 8px' }}>
        {navItems.map(item => (
          <button
            key={item.key}
            onClick={() => setActivePage(item.key)}
            style={{
              width: '100%', display: 'flex', alignItems: 'center', gap: 10,
              padding: '8px 12px', borderRadius: 'var(--radius-md)',
              background: activePage === item.key ? 'var(--bg-hover)' : 'transparent',
              color: activePage === item.key ? 'var(--text-primary)' : 'var(--text-secondary)',
              fontSize: 13, fontWeight: activePage === item.key ? 500 : 400,
              marginBottom: 2, transition: 'all 0.15s', textAlign: 'left',
              borderLeft: activePage === item.key ? '2px solid var(--accent)' : '2px solid transparent'
            }}
          >
            <span style={{ fontSize: 12, width: 16, textAlign: 'center', opacity: 0.8 }}>{item.icon}</span>
            {item.label}
          </button>
        ))}
      </div>

      {/* Taxonomy Domains */}
      <div style={{ padding: '12px 16px' }}>
        <p style={{ fontSize: 10, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 10 }}>
          Taxonomy Domains
        </p>
        {['Cognitive', 'Affective', 'Psychomotor'].map(d => (
          <div key={d} style={{
            display: 'flex', alignItems: 'center', gap: 8,
            padding: '5px 0', fontSize: 13, color: 'var(--text-secondary)'
          }}>
            <div style={{
              width: 8, height: 8, borderRadius: '50%',
              background: DOMAIN_COLORS[d.toLowerCase()], flexShrink: 0
            }} />
            {d}
          </div>
        ))}
      </div>

      {/* Recent History */}
      {history && history.length > 0 && (
        <div style={{ padding: '12px 16px', flex: 1, overflow: 'hidden' }}>
          <p style={{ fontSize: 10, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 10 }}>
            Recent
          </p>
          {history.slice(0, 5).map(doc => (
            <button
              key={doc._id}
              onClick={() => onSelectHistory(doc._id)}
              style={{
                width: '100%', textAlign: 'left', padding: '6px 8px',
                borderRadius: 'var(--radius-sm)', background: 'transparent',
                color: 'var(--text-muted)', fontSize: 12, marginBottom: 2,
                overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                transition: 'all 0.15s'
              }}
              onMouseEnter={e => { e.target.style.background = 'var(--bg-hover)'; e.target.style.color = 'var(--text-secondary)' }}
              onMouseLeave={e => { e.target.style.background = 'transparent'; e.target.style.color = 'var(--text-muted)' }}
              title={doc.title}
            >
              📄 {doc.title}
            </button>
          ))}
        </div>
      )}

      {/* User */}
      <div style={{
        padding: '12px 16px', borderTop: '1px solid var(--border)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between'
      }}>
        <div style={{ overflow: 'hidden' }}>
          <p style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {user?.name}
          </p>
          <p style={{ fontSize: 11, color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {user?.email}
          </p>
        </div>
        <button
          onClick={logout}
          title="Logout"
          style={{
            background: 'var(--bg-hover)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius-sm)', padding: '5px 8px',
            color: 'var(--text-muted)', fontSize: 11, flexShrink: 0
          }}
        >
          Out
        </button>
      </div>
    </div>
  )
}
