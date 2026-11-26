import { useEffect, useState } from 'react'
import { Building2 } from 'lucide-react'
import PortalLayout from '../../components/layout/PortalLayout'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import { getDepartments } from '../../api/departmentApi'

export default function WorkspaceDepartments() {
  const [departments, setDepartments] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getDepartments()
      .then((res) => setDepartments(res.data || []))
      .finally(() => setLoading(false))
  }, [])

  return (
    <PortalLayout title="Departments">
      <div className="directory-section">
        <div className="directory-header">
          <div>
            <h2 className="section-title">Shared Organization Departments</h2>
            <p className="section-subtitle">Standardized department reference list managed by System Admin</p>
          </div>
        </div>
        <div style={{ padding: '1.25rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem' }}>
          {loading ? <LoadingSpinner /> : departments.map((d) => (
            <div key={d.id} className="info-card">
              <div className="info-card-icon"><Building2 size={18} /></div>
              <h3>{d.name}</h3>
              <p>{d.description || 'Standard department'}</p>
            </div>
          ))}
        </div>
      </div>
    </PortalLayout>
  )
}
