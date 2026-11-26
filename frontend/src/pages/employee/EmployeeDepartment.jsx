import { useEffect, useState } from 'react'
import { Building2 } from 'lucide-react'
import PortalLayout from '../../components/layout/PortalLayout'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import { getEmployeeDepartment } from '../../api/employeePortalApi'
import { extractApiError } from '../../utils/errorUtils'
import toast from 'react-hot-toast'

export default function EmployeeDepartment() {
  const [info, setInfo] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getEmployeeDepartment()
      .then((res) => setInfo(res.data))
      .catch((err) => toast.error(extractApiError(err, 'Failed to load department info')))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <PortalLayout title="My Department"><LoadingSpinner fullPage /></PortalLayout>

  return (
    <PortalLayout title="My Department">
      <div className="detail-page">
        <div className="detail-card">
          <div className="detail-profile">
            <div className="info-card-icon" style={{ width: 64, height: 64 }}><Building2 size={30} /></div>
            <div>
              <h2 className="detail-name">{info?.department?.name}</h2>
              <p className="detail-title">{info?.department?.description}</p>
            </div>
          </div>
          <div className="detail-grid">
            <div className="detail-item"><div><span className="detail-label">Company</span><span className="detail-value">{info?.company_name}</span></div></div>
            <div className="detail-item"><div><span className="detail-label">Your Job Title</span><span className="detail-value">{info?.job_title}</span></div></div>
            <div className="detail-item"><div><span className="detail-label">Employee ID</span><span className="detail-value"><code>{info?.employee_code}</code></span></div></div>
          </div>
        </div>
      </div>
    </PortalLayout>
  )
}
