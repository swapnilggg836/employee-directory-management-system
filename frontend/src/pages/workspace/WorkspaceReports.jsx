import { useEffect, useState } from 'react'
import { Download } from 'lucide-react'
import PortalLayout from '../../components/layout/PortalLayout'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import { exportEmployees, getWorkspaceReports } from '../../api/workspaceApi'
import { downloadBlob } from '../../utils/csvUtils'
import { extractApiError } from '../../utils/errorUtils'
import toast from 'react-hot-toast'

export default function WorkspaceReports() {
  const [report, setReport] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getWorkspaceReports()
      .then((res) => setReport(res.data))
      .catch((err) => toast.error(extractApiError(err, 'Failed to load reports')))
      .finally(() => setLoading(false))
  }, [])

  const handleExport = async () => {
    try {
      const res = await exportEmployees({})
      downloadBlob(res.data, `workspace_report_${new Date().toISOString().split('T')[0]}.csv`)
      toast.success('CSV report downloaded')
    } catch {
      toast.error('Export failed')
    }
  }

  if (loading) return <PortalLayout title="Workspace Reports"><LoadingSpinner fullPage /></PortalLayout>

  const maxDept = Math.max(1, ...(report?.by_department || []).map((d) => d.count))

  return (
    <PortalLayout title="Workforce Reports">
      <div className="directory-section">
        <div className="directory-header">
          <div>
            <h2 className="section-title">Headcount &amp; Distribution Reports</h2>
            <p className="section-subtitle">Workspace-isolated workforce analytics</p>
          </div>
          <button type="button" className="btn btn-primary" onClick={handleExport}>
            <Download size={16} /> Export Full CSV
          </button>
        </div>

        <div style={{ padding: '1.5rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
          <div className="info-card">
            <h3>Employees by Department</h3>
            {(report?.by_department || []).map((item) => (
              <div key={item.department} style={{ marginTop: '0.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                  <span>{item.department}</span>
                  <strong>{item.count}</strong>
                </div>
                <div style={{ height: 8, background: 'var(--bg)', borderRadius: 999, overflow: 'hidden', marginTop: 4 }}>
                  <div style={{ height: '100%', width: `${(item.count / maxDept) * 100}%`, background: 'var(--primary)' }} />
                </div>
              </div>
            ))}
          </div>

          <div className="info-card">
            <h3>Employment Types</h3>
            {(report?.by_employment_type || []).map((item) => (
              <div key={item.type} className="department-item">
                <span className="department-item-name">{item.type}</span>
                <strong>{item.count}</strong>
              </div>
            ))}
          </div>
        </div>
      </div>
    </PortalLayout>
  )
}
