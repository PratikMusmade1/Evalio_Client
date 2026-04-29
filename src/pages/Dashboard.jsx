import { useState, useEffect } from 'react'
import axios from 'axios'
import Sidebar from '../components/Sidebar'
import PieChart from '../components/PieChart'

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000'

const DOMAIN_COLORS = {
  cognitive: 'var(--cognitive)',
  affective: 'var(--affective)',
  psychomotor: 'var(--psychomotor)'
}

const DOMAIN_BG = {
  cognitive: 'var(--cognitive-bg)',
  affective: 'var(--affective-bg)',
  psychomotor: 'var(--psychomotor-bg)'
}

const DOMAIN_BORDER = {
  cognitive: 'var(--cognitive-border)',
  affective: 'var(--affective-border)',
  psychomotor: 'var(--psychomotor-border)'
}

export default function Dashboard({ onResult }) {
  const [activePage, setActivePage] = useState('upload')
  const [history, setHistory] = useState([])
  const [currentDoc, setCurrentDoc] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState(null)
  const [text, setText] = useState('')
  const [title, setTitle] = useState('')
  const [selectedFile, setSelectedFile] = useState(null)
  const [inputMode, setInputMode] = useState('text')
  const [verbSearch, setVerbSearch] = useState('')
  const [verbPage, setVerbPage] = useState(1)
  const VERBS_PER_PAGE = 10
  const [sentenceSearch, setSentenceSearch] = useState('')
  const [sentencePage, setSentencePage] = useState(1)
  const SENTENCES_PER_PAGE = 10
  const [theme, setTheme] = useState('dark')

  useEffect(() => {
    fetchHistory()
  }, [])

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark'
    setTheme(newTheme)
    document.documentElement.setAttribute('data-theme', newTheme)
  }

  const fetchHistory = async () => {
    try {
      const res = await axios.get(`${API}/api/documents`)
      setHistory(res.data)
    } catch (e) {}
  }

  const handleSelectHistory = async (id) => {
    try {
      const res = await axios.get(`${API}/api/documents/${id}`)
      setCurrentDoc(res.data)
      setActivePage('charts')
    } catch (e) {}
  }

  const handleAnalyze = async () => {
    setUploading(true)
    setError(null)
    try {
      let res
      if (inputMode === 'file' && selectedFile) {
        const form = new FormData()
        form.append('file', selectedFile)
        form.append('title', title || selectedFile.name.replace(/\.[^/.]+$/, ''))
        res = await axios.post(`${API}/api/analyze-pdf`, form, {
          headers: { 'Content-Type': 'multipart/form-data' },
          timeout: 300000
        })
      } else {
        if (!text.trim() || text.trim().length < 10) {
          setError('Please enter at least 10 characters.')
          setUploading(false)
          return
        }
        res = await axios.post(`${API}/api/analyze`, { text, title: title || 'Untitled Document' })
      }
      setCurrentDoc(res.data)
      setActivePage('charts')
      fetchHistory()
    } catch (err) {
      setError(err.response?.data?.error || 'Analysis failed. Make sure all services are running.')
    } finally {
      setUploading(false)
    }
  }

  // Extract all verbs from sentences
  const getAllVerbs = () => {
    if (!currentDoc?.sentences) return []
    const verbMap = {}
    currentDoc.sentences.forEach(s => {
      const domain = s.domain
      const words = s.text.split(/\s+/)
      words.forEach(w => {
        const clean = w.toLowerCase().replace(/[^a-z]/g, '')
        if (!clean || clean.length < 3) return
        const key = `${clean}__${domain}`
        if (!verbMap[key]) verbMap[key] = { verb: clean, domain, frequency: 0, confidence: s.confidence }
        verbMap[key].frequency++
      })
    })
    return Object.values(verbMap).sort((a, b) => b.frequency - a.frequency)
  }

  // Sentence filtering and pagination
  const filteredSentences = currentDoc?.sentences?.filter(s =>
    s.text.toLowerCase().includes(sentenceSearch.toLowerCase())
  ) || []
  const totalSentencePages = Math.ceil(filteredSentences.length / SENTENCES_PER_PAGE)
  const pagedSentences = filteredSentences.slice((sentencePage - 1) * SENTENCES_PER_PAGE, sentencePage * SENTENCES_PER_PAGE)

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
        history={history}
        onSelectHistory={handleSelectHistory}
      />

      <div style={{ flex: 1, overflow: 'auto', background: 'var(--bg-primary)' }}>

        {/* Top bar */}
        <div style={{
          padding: '0 28px', height: 52, borderBottom: '1px solid var(--border)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          background: 'var(--bg-secondary)', position: 'sticky', top: 0, zIndex: 10
        }}>
          <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
            Analyze research paper by educational domains
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button
              onClick={toggleTheme}
              style={{
                padding: '6px 12px', borderRadius: 'var(--radius-md)',
                background: 'var(--bg-card)', border: '1px solid var(--border)',
                color: 'var(--text-secondary)', fontSize: 12, display: 'flex',
                alignItems: 'center', gap: 6, transition: 'all 0.2s'
              }}
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            >
              {theme === 'dark' ? '☀️' : '🌙'}
              {theme === 'dark' ? 'Light' : 'Dark'}
            </button>
            {currentDoc && (
              <span style={{ fontSize: 12, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                {currentDoc.title}
              </span>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', height: 'calc(100vh - 52px)', overflow: 'hidden' }}>

          {/* Main content */}
          <div style={{ flex: 1, overflow: 'auto', padding: '24px 28px' }}>

            {/* Tabs */}
            <div style={{
              display: 'flex', gap: 4, marginBottom: 24,
              borderBottom: '1px solid var(--border)', paddingBottom: 0
            }}>
              {[
                { key: 'upload', label: 'Upload Document', icon: '↑' },
                { key: 'charts', label: 'Overview', icon: '◎' },
                { key: 'recommendations', label: 'Recommendations', icon: '⊞' },
                { key: 'verbs', label: 'Sentence Analysis', icon: '≡' },
                { key: 'about', label: 'Reports', icon: '📄' }
              ].map(tab => (
                <button
                  key={tab.key}
                  onClick={() => setActivePage(tab.key)}
                  style={{
                    padding: '10px 16px', background: 'none', fontSize: 13,
                    fontWeight: activePage === tab.key ? 600 : 400,
                    color: activePage === tab.key ? 'var(--text-primary)' : 'var(--text-secondary)',
                    borderBottom: activePage === tab.key ? '2px solid var(--accent)' : '2px solid transparent',
                    marginBottom: -1, transition: 'all 0.15s'
                  }}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* ─── UPLOAD TAB ─── */}
            {activePage === 'upload' && (
              <div style={{ maxWidth: 680 }}>
                <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 6 }}>Upload Document</h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: 13, marginBottom: 24 }}>
                  Upload a PDF or paste text to analyze Bloom's Taxonomy domain distribution
                </p>

                {/* Mode toggle */}
                <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
                  {['text', 'file'].map(mode => (
                    <button
                      key={mode}
                      onClick={() => { setInputMode(mode); setSelectedFile(null) }}
                      style={{
                        padding: '7px 16px', borderRadius: 'var(--radius-md)',
                        background: inputMode === mode ? 'var(--accent)' : 'var(--bg-card)',
                        border: `1px solid ${inputMode === mode ? 'var(--accent)' : 'var(--border)'}`,
                        color: inputMode === mode ? 'white' : 'var(--text-secondary)',
                        fontSize: 13, fontWeight: 500
                      }}
                    >
                      {mode === 'text' ? 'Paste Text' : 'Upload PDF'}
                    </button>
                  ))}
                </div>

                {/* Title */}
                <div style={{ marginBottom: 16 }}>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--text-secondary)', marginBottom: 6 }}>
                    Document Title (optional)
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                    placeholder="e.g. Machine Learning Survey Paper"
                    style={{
                      width: '100%', padding: '9px 14px',
                      background: 'var(--bg-card)', border: '1px solid var(--border)',
                      borderRadius: 'var(--radius-md)', color: 'var(--text-primary)', fontSize: 14
                    }}
                  />
                </div>

                {/* Text input */}
                {inputMode === 'text' && (
                  <div style={{ marginBottom: 20 }}>
                    <textarea
                      rows={12}
                      value={text}
                      onChange={e => setText(e.target.value)}
                      placeholder="Paste your article or research paper text here..."
                      style={{
                        width: '100%', padding: '12px 14px',
                        background: 'var(--bg-card)', border: '1px solid var(--border)',
                        borderRadius: 'var(--radius-md)', color: 'var(--text-primary)',
                        fontSize: 13, resize: 'vertical', lineHeight: 1.7,
                        fontFamily: 'var(--font-main)'
                      }}
                    />
                    <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
                      {text.split(/\s+/).filter(Boolean).length} words
                    </p>
                  </div>
                )}

                {/* PDF input */}
                {inputMode === 'file' && (
                  <div style={{ marginBottom: 20 }}>
                    {!selectedFile ? (
                      <label style={{
                        display: 'flex', flexDirection: 'column', alignItems: 'center',
                        justifyContent: 'center', padding: '40px 20px',
                        border: '2px dashed var(--border)', borderRadius: 'var(--radius-lg)',
                        cursor: 'pointer', background: 'var(--bg-card)', transition: 'all 0.2s'
                      }}
                        onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--accent)'}
                        onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
                      >
                        <div style={{ fontSize: 32, marginBottom: 10 }}>📄</div>
                        <p style={{ fontWeight: 600, marginBottom: 4 }}>Click to select PDF</p>
                        <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>PDF files only</p>
                        <input type="file" accept="application/pdf"
                          onChange={e => { setSelectedFile(e.target.files[0]); setTitle(e.target.files[0]?.name.replace(/\.[^/.]+$/, '') || '') }}
                          style={{ display: 'none' }}
                        />
                      </label>
                    ) : (
                      <div style={{
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                        padding: '14px 16px', background: 'var(--cognitive-bg)',
                        border: '1px solid var(--cognitive-border)', borderRadius: 'var(--radius-lg)'
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <span style={{ fontSize: 24 }}>📄</span>
                          <div>
                            <p style={{ fontWeight: 600, fontSize: 13 }}>{selectedFile.name}</p>
                            <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                              {(selectedFile.size / 1024).toFixed(1)} KB
                            </p>
                          </div>
                        </div>
                        <button onClick={() => setSelectedFile(null)} style={{
                          background: 'none', color: 'var(--affective)', fontSize: 12, fontWeight: 600
                        }}>Remove</button>
                      </div>
                    )}
                  </div>
                )}

                {error && (
                  <div style={{
                    background: 'var(--affective-bg)', border: '1px solid var(--affective-border)',
                    borderRadius: 'var(--radius-md)', padding: '10px 14px',
                    color: 'var(--affective)', fontSize: 13, marginBottom: 16
                  }}>{error}</div>
                )}

                <button
                  onClick={handleAnalyze}
                  disabled={uploading || (inputMode === 'text' ? !text.trim() : !selectedFile)}
                  style={{
                    padding: '11px 28px',
                    background: uploading ? 'var(--border)' : 'var(--accent)',
                    color: 'white', borderRadius: 'var(--radius-md)',
                    fontSize: 14, fontWeight: 600, transition: 'all 0.2s',
                    opacity: (inputMode === 'text' ? !text.trim() : !selectedFile) ? 0.5 : 1
                  }}
                >
                  {uploading ? '⏳ Analyzing...' : 'Analyze Document'}
                </button>

                {uploading && (
                  <div style={{ marginTop: 16 }}>
                    <div style={{ height: 3, background: 'var(--border)', borderRadius: 2, overflow: 'hidden' }}>
                      <div style={{
                        height: '100%', width: '50%', background: 'var(--accent)',
                        borderRadius: 2, animation: 'progress 1.5s ease-in-out infinite'
                      }} />
                    </div>
                    <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 8 }}>
                      Running NLP pipeline...
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* ─── CHARTS / OVERVIEW TAB ─── */}
            {activePage === 'charts' && currentDoc && (
              <div style={{ maxWidth: 800, margin: '0 auto' }}>
                {/* Document info */}
                <div style={{
                  background: 'var(--bg-card)', border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-lg)', padding: '20px 24px', marginBottom: 24
                }}>
                  <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>Document Information</h3>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 24px' }}>
                    {[
                      { label: 'Filename', value: currentDoc.title },
                      { label: 'Analyzed On', value: new Date(currentDoc.created_at).toLocaleString('en-IN') },
                      { label: 'Total Sentences', value: currentDoc.sentence_count },
                      { label: 'Source', value: currentDoc.source?.toUpperCase() || 'TEXT' }
                    ].map(item => (
                      <div key={item.label} style={{ display: 'flex', gap: 8, alignItems: 'baseline' }}>
                        <span style={{ fontSize: 12, color: 'var(--text-muted)', minWidth: 100 }}>{item.label}:</span>
                        <span style={{ fontSize: 13, fontWeight: 500 }}>{item.value}</span>
                      </div>
                    ))}
                  </div>

                  {/* Domain count badges */}
                  <div style={{ display: 'flex', gap: 12, marginTop: 16 }}>
                    {Object.entries(currentDoc.domain_counts || {}).map(([domain, count]) => (
                      <div key={domain} style={{
                        background: DOMAIN_BG[domain], border: `1px solid ${DOMAIN_BORDER[domain]}`,
                        borderRadius: 'var(--radius-md)', padding: '6px 14px',
                        display: 'flex', alignItems: 'center', gap: 8
                      }}>
                        <span style={{
                          fontSize: 18, fontWeight: 800,
                          color: DOMAIN_COLORS[domain], fontFamily: 'var(--font-mono)'
                        }}>{count}</span>
                        <span style={{ fontSize: 11, color: 'var(--text-secondary)', textTransform: 'capitalize' }}>
                          {domain} sentences
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Domain Distribution chart */}
                <div style={{
                  background: 'var(--bg-card)', border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-lg)', padding: '20px 24px'
                }}>
                  <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20 }}>Domain Distribution</h3>
                  <div style={{ display: 'flex', gap: 40, alignItems: 'flex-start', flexWrap: 'wrap' }}>
                    <PieChart percentages={currentDoc.domain_percentages} />

                    {/* Percentage bars */}
                    <div style={{ flex: 1, minWidth: 250 }}>
                      {Object.entries(currentDoc.domain_percentages || {}).map(([domain, pct]) => (
                        <div key={domain} style={{ marginBottom: 16 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                            <span style={{ fontSize: 13, fontWeight: 500, textTransform: 'capitalize', color: DOMAIN_COLORS[domain] }}>
                              {domain}
                            </span>
                            <span style={{ fontSize: 13, fontWeight: 700, color: DOMAIN_COLORS[domain] }}>{pct}%</span>
                          </div>
                          <div style={{ height: 8, background: 'var(--border)', borderRadius: 4, overflow: 'hidden' }}>
                            <div style={{
                              width: `${pct}%`, height: '100%',
                              background: DOMAIN_COLORS[domain], borderRadius: 4,
                              transition: 'width 1s ease'
                            }} />
                          </div>
                          <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 3 }}>
                            {currentDoc.domain_counts?.[domain] || 0} sentences
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activePage === 'charts' && !currentDoc && (
              <div style={{
                textAlign: 'center', padding: '80px 20px',
                color: 'var(--text-muted)'
              }}>
                <div style={{ fontSize: 48, marginBottom: 16 }}>📊</div>
                <p style={{ fontSize: 16, marginBottom: 8 }}>No document analyzed yet</p>
                <p style={{ fontSize: 13 }}>Upload a document to see charts</p>
                <button
                  onClick={() => setActivePage('upload')}
                  style={{
                    marginTop: 20, padding: '9px 20px',
                    background: 'var(--accent)', color: 'white',
                    borderRadius: 'var(--radius-md)', fontSize: 13, fontWeight: 600
                  }}
                >Upload Document</button>
              </div>
            )}

            {/* ─── RECOMMENDATIONS TAB ─── */}
            {activePage === 'recommendations' && currentDoc && (
              <div style={{ maxWidth: 720 }}>
                <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 6 }}>Recommendations</h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: 13, marginBottom: 24 }}>
                  Suggestions based on domain distribution analysis
                </p>

                {(() => {
                  const pct = currentDoc.domain_percentages || {}
                  const dominant = Object.entries(pct).sort((a, b) => b[1] - a[1])[0]
                  const lowest = Object.entries(pct).sort((a, b) => a[1] - b[1])[0]

                  const tips = {
                    cognitive: [
                      'Strong intellectual content — good for knowledge transfer',
                      'Consider adding more practical demonstrations (psychomotor)',
                      'Include emotional engagement elements (affective)'
                    ],
                    affective: [
                      'Strong emotional and attitudinal content',
                      'Supplement with analytical tasks (cognitive)',
                      'Add hands-on activities to reinforce learning (psychomotor)'
                    ],
                    psychomotor: [
                      'Rich in practical and hands-on content',
                      'Strengthen conceptual understanding sections (cognitive)',
                      'Include motivational and value-based content (affective)'
                    ]
                  }

                  return (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                      <div style={{
                        background: DOMAIN_BG[dominant?.[0]],
                        border: `1px solid ${DOMAIN_BORDER[dominant?.[0]]}`,
                        borderRadius: 'var(--radius-lg)', padding: '16px 20px'
                      }}>
                        <p style={{ fontSize: 12, fontWeight: 600, color: DOMAIN_COLORS[dominant?.[0]], textTransform: 'uppercase', marginBottom: 8 }}>
                          Dominant Domain — {dominant?.[0]} ({dominant?.[1]}%)
                        </p>
                        {(tips[dominant?.[0]] || []).map((tip, i) => (
                          <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 6 }}>
                            <span style={{ color: DOMAIN_COLORS[dominant?.[0]] }}>→</span>
                            <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{tip}</p>
                          </div>
                        ))}
                      </div>

                      <div style={{
                        background: 'var(--bg-card)', border: '1px solid var(--border)',
                        borderRadius: 'var(--radius-lg)', padding: '16px 20px'
                      }}>
                        <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: 8 }}>
                          Needs Improvement — {lowest?.[0]} ({lowest?.[1]}%)
                        </p>
                        <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                          The {lowest?.[0]} domain is underrepresented. Consider adding more {lowest?.[0]}-oriented content to create a balanced learning experience.
                        </p>
                      </div>

                      <div style={{
                        background: 'var(--bg-card)', border: '1px solid var(--border)',
                        borderRadius: 'var(--radius-lg)', padding: '16px 20px'
                      }}>
                        <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: 8 }}>
                          Balance Score
                        </p>
                        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                          {Object.entries(pct).map(([d, v]) => (
                            <div key={d} style={{ flex: 1, textAlign: 'center' }}>
                              <div style={{ fontSize: 22, fontWeight: 800, color: DOMAIN_COLORS[d] }}>{v}%</div>
                              <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'capitalize' }}>{d}</div>
                              <div style={{ height: 4, background: 'var(--border)', borderRadius: 2, marginTop: 4, overflow: 'hidden' }}>
                                <div style={{ width: `${v}%`, height: '100%', background: DOMAIN_COLORS[d] }} />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )
                })()}
              </div>
            )}

            {activePage === 'recommendations' && !currentDoc && (
              <div style={{
                textAlign: 'center', padding: '80px 20px',
                color: 'var(--text-muted)'
              }}>
                <div style={{ fontSize: 48, marginBottom: 16 }}>📊</div>
                <p style={{ fontSize: 16, marginBottom: 8 }}>No document analyzed yet</p>
                <p style={{ fontSize: 13, marginBottom: 24 }}>Upload and analyze a document to get personalized recommendations</p>
                <button
                  onClick={() => setActivePage('upload')}
                  style={{
                    marginTop: 20, padding: '11px 24px',
                    background: 'var(--accent)', color: 'white',
                    borderRadius: 'var(--radius-md)', fontSize: 14, fontWeight: 600,
                    transition: 'all 0.2s'
                  }}
                >Upload Document</button>
              </div>
            )}

            {/* ─── SENTENCE ANALYSIS TAB ─── */}
            {activePage === 'verbs' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                  <div>
                    <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 4 }}>Sentence Analysis</h2>
                    <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                      {currentDoc ? `${filteredSentences.length} sentences analyzed` : 'No document analyzed yet'}
                    </p>
                  </div>
                  {currentDoc && (
                    <div style={{ position: 'relative' }}>
                      <input
                        type="text"
                        placeholder="Search sentences..."
                        value={sentenceSearch}
                        onChange={e => { setSentenceSearch(e.target.value); setSentencePage(1) }}
                        style={{
                          padding: '8px 14px 8px 34px',
                          background: 'var(--bg-card)', border: '1px solid var(--border)',
                          borderRadius: 'var(--radius-md)', color: 'var(--text-primary)', fontSize: 13,
                          width: 200
                        }}
                      />
                      <span style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontSize: 12 }}>🔍</span>
                    </div>
                  )}
                </div>

                {currentDoc ? (
                  <>
                    <div style={{
                      background: 'var(--bg-card)', border: '1px solid var(--border)',
                      borderRadius: 'var(--radius-lg)', overflow: 'hidden'
                    }}>
                      {/* Table header */}
                      <div style={{
                        display: 'grid', gridTemplateColumns: '3fr 1fr 1fr 1fr',
                        padding: '10px 20px', borderBottom: '1px solid var(--border)',
                        background: 'var(--bg-secondary)'
                      }}>
                        {['Sentence', 'Domain', 'Confidence', 'Scores'].map(h => (
                          <span key={h} style={{ fontSize: 11, fontWeight: 600, color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                            {h}
                          </span>
                        ))}
                      </div>

                      {/* Table rows */}
                      {pagedSentences.map((s, i) => {
                        const confPct = Math.round(s.confidence * 100)
                        const confColor = confPct >= 80 ? 'var(--psychomotor)' : confPct >= 60 ? 'var(--warning)' : 'var(--affective)'

                        return (
                          <div
                            key={i}
                            style={{
                              padding: '16px 20px', borderBottom: '1px solid var(--border)',
                              background: i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.01)'
                            }}
                          >
                            <div style={{ display: 'grid', gridTemplateColumns: '3fr 1fr 1fr 1fr', gap: 16, alignItems: 'center' }}>
                              {/* Sentence text */}
                              <div style={{ fontSize: 14, lineHeight: 1.5, color: 'var(--text-primary)' }}>
                                {s.text}
                              </div>

                              {/* Domain badge */}
                              <span style={{
                                display: 'inline-block', padding: '4px 12px',
                                background: DOMAIN_BG[s.domain], color: DOMAIN_COLORS[s.domain],
                                border: `1px solid ${DOMAIN_BORDER[s.domain]}`,
                                borderRadius: 6, fontSize: 12, fontWeight: 600,
                                textTransform: 'capitalize', width: 'fit-content'
                              }}>{s.domain}</span>

                              {/* Confidence */}
                              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                  <div style={{ flex: 1, height: 6, background: 'var(--border)', borderRadius: 3, overflow: 'hidden', maxWidth: 80 }}>
                                    <div style={{ width: `${confPct}%`, height: '100%', background: confColor, borderRadius: 3 }} />
                                  </div>
                                  <span style={{ fontSize: 12, color: confColor, fontWeight: 600, minWidth: 32 }}>{confPct}%</span>
                                </div>
                              </div>

                              {/* Scores */}
                              <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                                {Object.entries(s.scores || {}).map(([domain, score]) => (
                                  <div key={domain} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'capitalize', minWidth: 60 }}>
                                      {domain.substring(0, 3)}
                                    </span>
                                    <span style={{ fontSize: 11, fontWeight: 500, color: DOMAIN_COLORS[domain] }}>
                                      {(score * 100).toFixed(0)}%
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        )
                      })}
                    </div>

                    {/* Pagination */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 16 }}>
                      <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                        Showing {Math.min((sentencePage - 1) * SENTENCES_PER_PAGE + 1, filteredSentences.length)} to {Math.min(sentencePage * SENTENCES_PER_PAGE, filteredSentences.length)} of {filteredSentences.length} entries
                      </span>
                      <div style={{ display: 'flex', gap: 4 }}>
                        <button
                          onClick={() => setSentencePage(p => Math.max(1, p - 1))}
                          disabled={sentencePage === 1}
                          style={{
                            padding: '5px 12px', borderRadius: 'var(--radius-sm)',
                            background: 'var(--bg-card)', border: '1px solid var(--border)',
                            color: sentencePage === 1 ? 'var(--text-muted)' : 'var(--text-secondary)',
                            fontSize: 12
                          }}
                        >Previous</button>
                        {Array.from({ length: Math.min(5, totalSentencePages) }, (_, i) => i + 1).map(p => (
                          <button
                            key={p}
                            onClick={() => setSentencePage(p)}
                            style={{
                              width: 30, height: 30, borderRadius: 'var(--radius-sm)',
                              background: sentencePage === p ? 'var(--accent)' : 'var(--bg-card)',
                              border: `1px solid ${sentencePage === p ? 'var(--accent)' : 'var(--border)'}`,
                              color: sentencePage === p ? 'white' : 'var(--text-secondary)',
                              fontSize: 12, fontWeight: sentencePage === p ? 600 : 400
                            }}
                          >{p}</button>
                        ))}
                        {totalSentencePages > 5 && <span style={{ padding: '5px 4px', color: 'var(--text-muted)', fontSize: 12 }}>...</span>}
                        {totalSentencePages > 5 && (
                          <button
                            onClick={() => setSentencePage(totalSentencePages)}
                            style={{
                              width: 30, height: 30, borderRadius: 'var(--radius-sm)',
                              background: sentencePage === totalSentencePages ? 'var(--accent)' : 'var(--bg-card)',
                              border: `1px solid ${sentencePage === totalSentencePages ? 'var(--accent)' : 'var(--border)'}`,
                              color: sentencePage === totalSentencePages ? 'white' : 'var(--text-secondary)',
                              fontSize: 12
                            }}
                          >{totalSentencePages}</button>
                        )}
                        <button
                          onClick={() => setSentencePage(p => Math.min(totalSentencePages, p + 1))}
                          disabled={sentencePage === totalSentencePages}
                          style={{
                            padding: '5px 12px', borderRadius: 'var(--radius-sm)',
                            background: 'var(--bg-card)', border: '1px solid var(--border)',
                            color: sentencePage === totalSentencePages ? 'var(--text-muted)' : 'var(--text-secondary)',
                            fontSize: 12
                          }}
                        >Next</button>
                      </div>
                    </div>
                  </>
                ) : (
                  <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>
                    <p>No document analyzed yet. Upload one first.</p>
                  </div>
                )}
              </div>
            )}

            {/* ─── ABOUT / REPORTS TAB ─── */}
            {activePage === 'about' && (
              <div style={{ maxWidth: 680 }}>
                <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 6 }}>About Evalio</h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: 13, marginBottom: 24 }}>
                  How the analysis works
                </p>
                {[
                  { title: "What is Evalio?", body: "Evalio analyzes research papers and educational articles to classify content into Bloom's Taxonomy learning domains — Cognitive, Affective, and Psychomotor. This helps educators and researchers understand the learning focus distribution of their content." },
                  { title: "How does it work?", body: "Each sentence in your document is analyzed using a MiniLM sentence transformer model. The model computes semantic similarity between each sentence and rich descriptor texts for each domain. A softmax function converts similarity scores into domain probabilities." },
                  { title: "Bloom's Taxonomy", body: "Bloom's Taxonomy is an educational framework that classifies learning objectives into three domains: Cognitive (thinking/knowledge), Affective (emotions/attitudes), and Psychomotor (physical skills/hands-on). Understanding domain distribution helps create balanced educational content." },
                  { title: "Accuracy", body: "The system uses the paraphrase-MiniLM-L3-v2 model for fast and accurate sentence classification. Confidence scores above 70% indicate high certainty. Domain percentages always sum to exactly 100% using the largest remainder method." }
                ].map(item => (
                  <div key={item.title} style={{
                    background: 'var(--bg-card)', border: '1px solid var(--border)',
                    borderRadius: 'var(--radius-lg)', padding: '16px 20px', marginBottom: 14
                  }}>
                    <p style={{ fontSize: 14, fontWeight: 600, marginBottom: 8 }}>{item.title}</p>
                    <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.7 }}>{item.body}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      </div>

      <style>{`
        @keyframes progress {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(200%); }
        }
      `}</style>
    </div>
  )
}
