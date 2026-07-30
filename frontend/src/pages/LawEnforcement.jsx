import { useState, useMemo } from 'react'
import { AlertTriangle, Users, TrendingUp, MapPin, Eye, Download, Search, Filter } from 'lucide-react'

const CLUSTERS = [
  {
    id: 'CL001', name: 'Operation CBI Ghost', status: 'ACTIVE', priority: 'P1',
    state: 'Jharkhand / West Bengal', victims: 47, amount: '₹1.24Cr',
    activeSince: 'Mar 2024', scamType: 'Digital Arrest', lastActivity: '2 hours ago',
    nodes: 7, scammers: 2, mules: 2,
    phones: ['9876543210', '9812345678'],
    upis: ['mule1@paytm', 'mule2@phonepe'],
    riskScore: 97,
  },
  {
    id: 'CL002', name: 'KYC Fraud Ring — HDFC Fake', status: 'ACTIVE', priority: 'P2',
    state: 'Maharashtra', victims: 23, amount: '₹34L',
    activeSince: 'Aug 2024', scamType: 'KYC / OTP Fraud', lastActivity: '6 hours ago',
    nodes: 4, scammers: 1, mules: 1,
    phones: ['9123456789'],
    upis: ['kyc.agent@paytm'],
    riskScore: 89,
  },
  {
    id: 'CL003', name: 'Investment Scam Ring', status: 'ACTIVE', priority: 'P2',
    state: 'Karnataka / Tamil Nadu', victims: 31, amount: '₹87L',
    activeSince: 'Nov 2024', scamType: 'Investment Scam', lastActivity: '1 day ago',
    nodes: 5, scammers: 1, mules: 2,
    phones: ['9988776655'],
    upis: ['invest.profits@upi', 'trade.master@paytm'],
    riskScore: 94,
  },
]

const RECENT_COMPLAINTS = [
  { id: 'C-2024-08821', time: '14:32', type: 'Digital Arrest', amount: '₹2.5L', state: 'Delhi', status: 'NEW', clusterId: 'CL001' },
  { id: 'C-2024-08820', time: '13:18', type: 'KYC Fraud', amount: '₹45K', state: 'Pune', status: 'LINKED', clusterId: 'CL002' },
  { id: 'C-2024-08819', time: '12:55', type: 'Investment Scam', amount: '₹3.5L', state: 'Chennai', status: 'INVESTIGATING', clusterId: 'CL003' },
  { id: 'C-2024-08818', time: '11:40', type: 'Digital Arrest', amount: '₹1.2L', state: 'Hyderabad', status: 'LINKED', clusterId: 'CL001' },
  { id: 'C-2024-08817', time: '10:22', type: 'Job Scam', amount: '₹8K', state: 'Bengaluru', status: 'NEW', clusterId: null },
  { id: 'C-2024-08816', time: '09:15', type: 'Digital Arrest', amount: '₹4.8L', state: 'Mumbai', status: 'CLOSED', clusterId: 'CL001' },
]

function StatCard({ icon: Icon, value, label, sub, color }) {
  return (
    <div style={{ background: '#1a2235', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 14, padding: '18px 20px' }}>
      <div style={{ display: 'flex', items: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
        <div style={{ width: 36, height: 36, background: `${color}20`, border: `1px solid ${color}40`, borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon size={16} color={color} />
        </div>
      </div>
      <div style={{ fontSize: 28, fontWeight: 900, color, lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: 12, fontWeight: 700, color: '#E5E7EB', marginTop: 5 }}>{label}</div>
      <div style={{ fontSize: 10, color: '#6B7280', marginTop: 2 }}>{sub}</div>
    </div>
  )
}

const PRIORITY_COLORS = { P1: '#EF4444', P2: '#F59E0B', P3: '#3B82F6' }
const STATUS_COLORS = { ACTIVE: '#EF4444', INACTIVE: '#6B7280', CLOSED: '#22C55E' }
const COMPLAINT_STATUS = {
  NEW: { bg: 'rgba(59,130,246,0.15)', color: '#93C5FD', border: 'rgba(59,130,246,0.3)' },
  LINKED: { bg: 'rgba(245,158,11,0.15)', color: '#FCD34D', border: 'rgba(245,158,11,0.3)' },
  INVESTIGATING: { bg: 'rgba(139,92,246,0.15)', color: '#C4B5FD', border: 'rgba(139,92,246,0.3)' },
  CLOSED: { bg: 'rgba(34,197,94,0.15)', color: '#86EFAC', border: 'rgba(34,197,94,0.3)' },
}

export default function LawEnforcement({ lang }) {
  const [selected, setSelected] = useState(null)
  const [tab, setTab] = useState('clusters')

  // Feature 1: Search + filter state
  const [searchQuery, setSearchQuery] = useState('')
  const [filterState, setFilterState] = useState('ALL')
  const [filterType, setFilterType] = useState('ALL')
  const [filterStatus, setFilterStatus] = useState('ALL')

  // Filter complaints
  const filteredComplaints = useMemo(() => {
    return RECENT_COMPLAINTS.filter(c => {
      const matchSearch = !searchQuery ||
        c.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.state.toLowerCase().includes(searchQuery.toLowerCase())
      const matchState = filterState === 'ALL' || c.state === filterState
      const matchType = filterType === 'ALL' || c.type === filterType
      const matchStatus = filterStatus === 'ALL' || c.status === filterStatus
      return matchSearch && matchState && matchType && matchStatus
    })
  }, [searchQuery, filterState, filterType, filterStatus])

  // Filter clusters
  const filteredClusters = useMemo(() => {
    return CLUSTERS.filter(c => {
      if (!searchQuery) return true
      return c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.scamType.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.state.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.phones.some(p => p.includes(searchQuery))
    })
  }, [searchQuery])

  const card = { background: '#1a2235', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 14, padding: 20 }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Access badge */}
      <div style={{ background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 12, padding: '10px 16px', display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#EF4444', animation: 'pulse 2s infinite' }} />
        <div style={{ fontSize: 12, fontWeight: 700, color: '#EF4444' }}>LAW ENFORCEMENT COMMAND VIEW</div>
        <div style={{ fontSize: 11, color: '#6B7280', marginLeft: 'auto' }}>Restricted Access · ShieldAI Intelligence Platform</div>
      </div>

      {/* Stats row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 14 }}>
        <StatCard icon={AlertTriangle} value="3" label="Active Clusters" sub="Requires immediate action" color="#EF4444" />
        <StatCard icon={Users} value="101" label="Total Victims" sub="Across all clusters" color="#F59E0B" />
        <StatCard icon={TrendingUp} value="₹2.45Cr" label="Fraud Tracked" sub="Estimated total amount" color="#8B5CF6" />
        <StatCard icon={MapPin} value="8" label="States Affected" sub="Cross-jurisdictional" color="#3B82F6" />
      </div>

      {/* Sub-tabs */}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        {[
          { id: 'clusters', label: '🕸️ Fraud Clusters' },
          { id: 'complaints', label: '📋 Live Complaints' },
          { id: 'intel', label: '🔍 Intelligence Brief' },
        ].map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            style={{ padding: '8px 16px', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer', border: 'none', transition: 'all 0.2s', background: tab === t.id ? '#3B82F6' : 'rgba(255,255,255,0.05)', color: tab === t.id ? 'white' : '#9CA3AF' }}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Feature 1: Search + Filter bar */}
      {tab !== 'intel' && (
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          {/* Search input */}
          <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
            <Search size={13} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#6B7280' }} />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder={tab === 'clusters' ? 'Search clusters, states, phone numbers...' : 'Search complaints...'}
              style={{
                width: '100%', background: '#1a2235', border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: 9, padding: '8px 12px 8px 30px', color: '#F9FAFB',
                fontSize: 12, outline: 'none',
              }}
            />
          </div>

          {/* Status filter */}
          {tab === 'complaints' && (
            <>
              <select
                value={filterStatus}
                onChange={e => setFilterStatus(e.target.value)}
                style={{ background: '#1a2235', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 9, padding: '8px 12px', color: '#F9FAFB', fontSize: 12, cursor: 'pointer' }}>
                <option value="ALL">All Status</option>
                <option value="NEW">New</option>
                <option value="LINKED">Linked</option>
                <option value="INVESTIGATING">Investigating</option>
                <option value="CLOSED">Closed</option>
              </select>
              <select
                value={filterType}
                onChange={e => setFilterType(e.target.value)}
                style={{ background: '#1a2235', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 9, padding: '8px 12px', color: '#F9FAFB', fontSize: 12, cursor: 'pointer' }}>
                <option value="ALL">All Types</option>
                <option value="Digital Arrest">Digital Arrest</option>
                <option value="KYC Fraud">KYC Fraud</option>
                <option value="Investment Scam">Investment Scam</option>
                <option value="Job Scam">Job Scam</option>
              </select>
            </>
          )}

          {/* Clear filters */}
          {(searchQuery || filterStatus !== 'ALL' || filterType !== 'ALL') && (
            <button
              onClick={() => { setSearchQuery(''); setFilterStatus('ALL'); setFilterType('ALL') }}
              style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: '#EF4444', padding: '8px 12px', borderRadius: 9, fontSize: 12, cursor: 'pointer' }}>
              ✕ Clear
            </button>
          )}

          {/* Results count */}
          <div style={{ fontSize: 11, color: '#6B7280', whiteSpace: 'nowrap' }}>
            {tab === 'complaints' ? `${filteredComplaints.length} results` : `${filteredClusters.length} clusters`}
          </div>
        </div>
      )}

      {/* Clusters tab */}
      {tab === 'clusters' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {filteredClusters.length === 0 && (
            <div style={{ textAlign: 'center', padding: 40, color: '#6B7280', fontSize: 13 }}>
              No clusters match your search
            </div>
          )}
          {filteredClusters.map(cluster => (
            <div key={cluster.id}
              onClick={() => setSelected(selected?.id === cluster.id ? null : cluster)}
              style={{ ...card, cursor: 'pointer', borderColor: selected?.id === cluster.id ? 'rgba(59,130,246,0.4)' : 'rgba(255,255,255,0.08)', transition: 'all 0.2s' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14, flexWrap: 'wrap' }}>
                {/* Priority badge */}
                <div style={{ width: 32, height: 32, borderRadius: 8, background: `${PRIORITY_COLORS[cluster.priority]}20`, border: `1px solid ${PRIORITY_COLORS[cluster.priority]}40`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 900, color: PRIORITY_COLORS[cluster.priority], flexShrink: 0 }}>
                  {cluster.priority}
                </div>

                <div style={{ flex: 1, minWidth: 200 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: 14, fontWeight: 700 }}>{cluster.name}</span>
                    <span style={{ fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 99, background: `${STATUS_COLORS[cluster.status]}20`, color: STATUS_COLORS[cluster.status], border: `1px solid ${STATUS_COLORS[cluster.status]}40` }}>{cluster.status}</span>
                  </div>
                  <div style={{ fontSize: 12, color: '#9CA3AF' }}>{cluster.scamType} · {cluster.state}</div>
                  <div style={{ fontSize: 11, color: '#6B7280', marginTop: 2 }}>Active since {cluster.activeSince} · Last activity: {cluster.lastActivity}</div>
                </div>

                <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                  {[
                    { label: 'Victims', val: cluster.victims, color: '#EF4444' },
                    { label: 'Fraud', val: cluster.amount, color: '#F59E0B' },
                    { label: 'Risk', val: `${cluster.riskScore}%`, color: '#8B5CF6' },
                  ].map(s => (
                    <div key={s.label} style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: 16, fontWeight: 900, color: s.color }}>{s.val}</div>
                      <div style={{ fontSize: 10, color: '#6B7280' }}>{s.label}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Expanded view */}
              {selected?.id === cluster.id && (
                <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid rgba(255,255,255,0.06)', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                  <div>
                    <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: 1.5, textTransform: 'uppercase', color: '#6B7280', marginBottom: 8 }}>Known Phone Numbers</div>
                    {cluster.phones.map(p => (
                      <div key={p} style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 7, padding: '6px 10px', fontSize: 12, fontFamily: 'monospace', color: '#EF4444', marginBottom: 4 }}>
                        {p}
                      </div>
                    ))}
                  </div>
                  <div>
                    <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: 1.5, textTransform: 'uppercase', color: '#6B7280', marginBottom: 8 }}>Money Mule UPI IDs</div>
                    {cluster.upis.map(u => (
                      <div key={u} style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: 7, padding: '6px 10px', fontSize: 12, fontFamily: 'monospace', color: '#F59E0B', marginBottom: 4 }}>
                        {u}
                      </div>
                    ))}
                  </div>
                  <div style={{ gridColumn: '1/-1', display: 'flex', gap: 8 }}>
                    <button style={{ display: 'flex', alignItems: 'center', gap: 6, background: '#1D4ED8', color: 'white', border: 'none', padding: '8px 14px', borderRadius: 8, fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>
                      <Eye size={13} /> View Full Intelligence Report
                    </button>
                    <button style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'rgba(255,255,255,0.05)', color: '#9CA3AF', border: '1px solid rgba(255,255,255,0.1)', padding: '8px 14px', borderRadius: 8, fontSize: 12, cursor: 'pointer' }}>
                      <Download size={13} /> Export to FIR Format
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Complaints tab */}
      {tab === 'complaints' && (
        <div style={card}>
          <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', color: '#3B82F6', marginBottom: 14 }}>
            📋 Incoming Complaints — Today
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
                  {['Complaint ID', 'Time', 'Type', 'Amount', 'State', 'Status', 'Linked Cluster'].map(h => (
                    <th key={h} style={{ textAlign: 'left', padding: '8px 12px', fontSize: 10, fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase', color: '#6B7280' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredComplaints.length === 0 && (
                    <tr><td colSpan={7} style={{ padding: 24, textAlign: 'center', color: '#6B7280', fontSize: 13 }}>No complaints match your filters</td></tr>
                  )}
                  {filteredComplaints.map(c => {
                  const sc = COMPLAINT_STATUS[c.status] || COMPLAINT_STATUS.NEW
                  return (
                    <tr key={c.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                      <td style={{ padding: '10px 12px', fontFamily: 'monospace', color: '#93C5FD' }}>{c.id}</td>
                      <td style={{ padding: '10px 12px', color: '#9CA3AF' }}>{c.time}</td>
                      <td style={{ padding: '10px 12px' }}>{c.type}</td>
                      <td style={{ padding: '10px 12px', fontWeight: 700, color: '#F59E0B' }}>{c.amount}</td>
                      <td style={{ padding: '10px 12px', color: '#9CA3AF' }}>{c.state}</td>
                      <td style={{ padding: '10px 12px' }}>
                        <span style={{ background: sc.bg, color: sc.color, border: `1px solid ${sc.border}`, borderRadius: 6, padding: '2px 8px', fontSize: 10, fontWeight: 700 }}>{c.status}</span>
                      </td>
                      <td style={{ padding: '10px 12px', fontFamily: 'monospace', fontSize: 11, color: c.clusterId ? '#EF4444' : '#4B5563' }}>
                        {c.clusterId || '—'}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Intel Brief tab */}
      {tab === 'intel' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <div style={card}>
            <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', color: '#EF4444', marginBottom: 14 }}>🚨 Priority Actions</div>
            {[
              { text: 'Operation CBI Ghost: 3 new victims in last 24h. Recommend immediate network block request to DoT for numbers 9876543210, 9812345678.' },
              { text: 'Investment Scam Ring active again after 72h dormancy. WhatsApp group link detected — coordination with Meta India advised.' },
              { text: 'KYC Ring pivoting from HDFC to SBI brand — new script patterns detected in 2 complaints.' },
            ].map((item, i) => (
              <div key={i} style={{ display: 'flex', gap: 10, padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,0.05)', fontSize: 12, color: '#E5E7EB', lineHeight: 1.6 }}>
                <span style={{ color: '#EF4444', fontWeight: 700, flexShrink: 0 }}>{i + 1}.</span>
                {item.text}
              </div>
            ))}
          </div>
          <div style={card}>
            <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', color: '#3B82F6', marginBottom: 14 }}>📡 Recommended Actions</div>
            {[
              { label: 'Number Block Request', detail: 'Submit to DoT Sanchar Saathi portal for 9876543210, 9812345678', color: '#EF4444' },
              { label: 'UPI Freeze Request', detail: 'Submit to NPCI for mule1@paytm, mule2@phonepe, invest.profits@upi', color: '#F59E0B' },
              { label: 'Cross-State Alert', detail: 'Notify Jharkhand, WB, MH, KA, TN cyber cells with cluster profiles', color: '#8B5CF6' },
              { label: 'Public Advisory', detail: 'Issue CERT-In advisory on Digital Arrest scam uptick in eastern states', color: '#3B82F6' },
            ].map((item, i) => (
              <div key={i} style={{ padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: item.color }}>{item.label}</div>
                <div style={{ fontSize: 11, color: '#9CA3AF', marginTop: 3, lineHeight: 1.5 }}>{item.detail}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
