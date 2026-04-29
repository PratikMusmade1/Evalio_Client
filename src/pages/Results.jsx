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

export default function Results({ data, onBack }) {
  if (!data) return null
  const { sentence_count = 0, domain_counts = {}, domain_percentages = {}, sentences = [] } = data
  const dominant = Object.entries(domain_percentages).sort((a, b) => b[1] - a[1])[0]?.[0] || 'cognitive'

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', padding: '28px' }}>
      <div style={{ maxWidth: 1000, margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
          <div>
            <button onClick={onBack} style={{ background: 'none', color: 'var(--accent)', fontSize: 13, fontWeight: 500, marginBottom: 6, display: 'block' }}>
              ← Back to Dashboard
            </button>
            <h2 style={{ fontSize: 22, fontWeight: 700 }}>Sentence Analysis</h2>
          </div>
          <div style={{ background: DOMAIN_BG[dominant], border: `2px solid ${DOMAIN_BORDER[dominant]}`, borderRadius: 'var(--radius-lg)', padding: '10px 18px', textAlign: 'center' }}>
            <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', marginBottom: 2 }}>Dominant Domain</div>
            <div style={{ fontSize: 18, fontWeight: 800, color: DOMAIN_COLORS[dominant], textTransform: 'capitalize' }}>{dominant}</div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 24 }}>
          {[
            { label: 'Total Sentences', value: sentence_count },
            ...Object.entries(domain_counts).map(([d, c]) => ({ label: `${d.charAt(0).toUpperCase() + d.slice(1)}`, value: c, domain: d }))
          ].map((stat, i) => (
            <div key={i} style={{ background: 'var(--bg-card)', borderRadius: 'var(--radius-lg)', border: `1px solid ${stat.domain ? DOMAIN_BORDER[stat.domain] : 'var(--border)'}`, padding: '16px 20px', textAlign: 'center' }}>
              <div style={{ fontSize: 28, fontWeight: 800, color: stat.domain ? DOMAIN_COLORS[stat.domain] : 'var(--text-primary)' }}>{stat.value}</div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{stat.label}</div>
            </div>
          ))}
        </div>

        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '20px' }}>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 16 }}>Each sentence is color-coded by its dominant learning domain.</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {sentences.slice(0, 100).map((s, i) => {
              const domain = typeof s === 'string' ? 'cognitive' : (s.domain || 'cognitive')
              const text = typeof s === 'string' ? s : s.text
              const conf = typeof s === 'string' ? 0 : (s.confidence || 0)
              return (
                <div key={i} style={{ padding: '10px 14px', borderRadius: 'var(--radius-md)', background: DOMAIN_BG[domain] || 'var(--bg-hover)', borderLeft: `3px solid ${DOMAIN_COLORS[domain] || 'var(--border)'}`, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                  <p style={{ fontSize: 13, lineHeight: 1.6, flex: 1, color: 'var(--text-primary)', margin: 0 }}>{text}</p>
                  <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexShrink: 0 }}>
                    <span style={{ background: DOMAIN_COLORS[domain], color: 'white', borderRadius: 4, padding: '2px 8px', fontSize: 10, fontWeight: 600, textTransform: 'capitalize' }}>{domain}</span>
                    {conf > 0 && <span style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>{Math.round(conf * 100)}%</span>}
                  </div>
                </div>
              )
            })}
            {sentences.length > 100 && (
              <p style={{ fontSize: 12, color: 'var(--text-muted)', textAlign: 'center', padding: '8px' }}>
                Showing first 100 of {sentences.length} sentences
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
