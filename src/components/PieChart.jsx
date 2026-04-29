export default function PieChart({ percentages }) {
  const cog = percentages?.cognitive || 0
  const aff = percentages?.affective || 0
  const psy = percentages?.psychomotor || 0

  const size = 200
  const cx = size / 2
  const cy = size / 2
  const r = 70
  const innerR = 40

  // Convert percentages to angles
  const total = cog + aff + psy || 100
  const cogAngle = (cog / total) * 360
  const affAngle = (aff / total) * 360
  const psyAngle = (psy / total) * 360

  const toRad = deg => (deg - 90) * Math.PI / 180

  const getPath = (startDeg, endDeg, color) => {
    if (endDeg - startDeg === 0) return null
    const gap = 1.5
    const s = startDeg + gap
    const e = endDeg - gap
    if (e <= s) return null

    const x1 = cx + r * Math.cos(toRad(s))
    const y1 = cy + r * Math.sin(toRad(s))
    const x2 = cx + r * Math.cos(toRad(e))
    const y2 = cy + r * Math.sin(toRad(e))
    const ix1 = cx + innerR * Math.cos(toRad(s))
    const iy1 = cy + innerR * Math.sin(toRad(s))
    const ix2 = cx + innerR * Math.cos(toRad(e))
    const iy2 = cy + innerR * Math.sin(toRad(e))
    const large = (e - s) > 180 ? 1 : 0

    return (
      <path
        key={color}
        d={`M ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} L ${ix2} ${iy2} A ${innerR} ${innerR} 0 ${large} 0 ${ix1} ${iy1} Z`}
        fill={color}
        opacity={0.9}
      />
    )
  }

  const segments = [
    { start: 0, end: cogAngle, color: '#4f8ef7', label: 'Cognitive', value: cog },
    { start: cogAngle, end: cogAngle + affAngle, color: '#f05c7a', label: 'Affective', value: aff },
    { start: cogAngle + affAngle, end: 360, color: '#34c997', label: 'Psychomotor', value: psy }
  ]

  const dominant = segments.reduce((a, b) => a.value > b.value ? a : b)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
      <div style={{ position: 'relative' }}>
        <svg width={size} height={size}>
          {segments.map(s => getPath(s.start, s.end, s.color))}
          {/* Center text */}
          <text x={cx} y={cy - 6} textAnchor="middle" fill="#e8eaf0" fontSize="22" fontWeight="700" fontFamily="DM Sans">
            {dominant.value}%
          </text>
          <text x={cx} y={cy + 12} textAnchor="middle" fill="#8892b0" fontSize="11" fontFamily="DM Sans">
            {dominant.label}
          </text>
        </svg>
      </div>

      {/* Legend */}
      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', justifyContent: 'center' }}>
        {segments.map(s => (
          <div key={s.label} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div style={{ width: 10, height: 10, borderRadius: 3, background: s.color, flexShrink: 0 }} />
            <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
              {s.label} ({s.value}%)
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
