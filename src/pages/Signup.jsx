import { useState } from 'react'
import { useAuth } from '../context/AuthContext'

export default function Signup({ onSwitch }) {
  const { signup } = useAuth()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      await signup(name, email, password)
    } catch (err) {
      setError(err.response?.data?.error || 'Signup failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const inputStyle = {
    width: '100%', padding: '10px 14px',
    background: 'var(--bg-secondary)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius-md)', color: 'var(--text-primary)',
    fontSize: 14, transition: 'border-color 0.2s'
  }

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center',
      justifyContent: 'center', background: 'var(--bg-primary)', padding: '20px'
    }}>
      <div style={{ width: '100%', maxWidth: 420 }}>

        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <div style={{
              width: 36, height: 36, borderRadius: 10,
              background: 'linear-gradient(135deg, #4f8ef7, #6c63ff)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 18, fontWeight: 700, color: 'white'
            }}>E</div>
            <span style={{ fontSize: 24, fontWeight: 700 }}>Evalio</span>
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: 13 }}>
            Research Paper Analysis Tool
          </p>
        </div>

        <div style={{
          background: 'var(--bg-card)', borderRadius: 'var(--radius-xl)',
          border: '1px solid var(--border)', padding: '32px'
        }}>
          <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 6 }}>Create account</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: 13, marginBottom: 28 }}>
            Start analyzing research papers
          </p>

          <form onSubmit={handleSubmit}>
            {[
              { label: 'Full name', value: name, setter: setName, type: 'text', placeholder: 'John Doe' },
              { label: 'Email address', value: email, setter: setEmail, type: 'email', placeholder: 'you@example.com' },
              { label: 'Password', value: password, setter: setPassword, type: 'password', placeholder: '••••••••' }
            ].map(field => (
              <div key={field.label} style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: 'var(--text-secondary)', marginBottom: 6 }}>
                  {field.label}
                </label>
                <input
                  type={field.type}
                  value={field.value}
                  onChange={e => field.setter(e.target.value)}
                  placeholder={field.placeholder}
                  required
                  style={inputStyle}
                  onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                  onBlur={e => e.target.style.borderColor = 'var(--border)'}
                />
              </div>
            ))}

            {error && (
              <div style={{
                background: 'var(--affective-bg)', border: '1px solid var(--affective-border)',
                borderRadius: 'var(--radius-md)', padding: '10px 14px',
                color: 'var(--affective)', fontSize: 13, marginBottom: 16
              }}>{error}</div>
            )}

            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%', padding: '11px', marginTop: 8,
                background: loading ? 'var(--border)' : 'var(--accent)',
                color: 'white', borderRadius: 'var(--radius-md)',
                fontSize: 14, fontWeight: 600
              }}
            >
              {loading ? 'Creating account...' : 'Create account'}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: 20, fontSize: 13, color: 'var(--text-secondary)' }}>
            Already have an account?{' '}
            <button onClick={onSwitch} style={{
              background: 'none', color: 'var(--accent)', fontSize: 13, fontWeight: 600
            }}>Sign in</button>
          </p>
        </div>
      </div>
    </div>
  )
}
