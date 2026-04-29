import { useState } from 'react'
import { useAuth } from './context/AuthContext'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Dashboard from './pages/Dashboard'
import Results from './pages/Results'

export default function App() {
  const { user, loading } = useAuth()
  const [authPage, setAuthPage] = useState('login') // 'login' | 'signup'
  const [page, setPage] = useState('dashboard')     // 'dashboard' | 'results'
  const [resultData, setResultData] = useState(null)

  if (loading) return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      height: '100vh', background: 'var(--bg-primary)'
    }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{
          width: 40, height: 40, border: '3px solid var(--border)',
          borderTopColor: 'var(--accent)', borderRadius: '50%',
          animation: 'spin 0.8s linear infinite', margin: '0 auto 12px'
        }} />
        <p style={{ color: 'var(--text-secondary)', fontSize: 13 }}>Loading Evalio...</p>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )

  if (!user) {
    if (authPage === 'signup') return <Signup onSwitch={() => setAuthPage('login')} />
    return <Login onSwitch={() => setAuthPage('signup')} />
  }

  const goToResults = (data) => {
    setResultData(data)
    setPage('results')
  }

  return (
    <>
      {page === 'dashboard' && <Dashboard onResult={goToResults} />}
      {page === 'results' && <Results data={resultData} onBack={() => setPage('dashboard')} />}
    </>
  )
}
