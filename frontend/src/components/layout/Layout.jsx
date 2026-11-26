import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Sidebar from './Sidebar'
import Navbar from './Navbar'
import DepartmentsModal from '../common/DepartmentsModal'
import { getDepartments } from '../../api/departmentApi'

export default function Layout({ children, title = 'EmployeeHub', onSelectDepartment }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [deptModalOpen, setDeptModalOpen] = useState(false)
  const [departments, setDepartments] = useState([])
  const navigate = useNavigate()

  useEffect(() => {
    if (!deptModalOpen || departments.length > 0) return
    getDepartments()
      .then((res) => setDepartments(res.data))
      .catch(() => {})
  }, [deptModalOpen, departments.length])

  const handleDeptFilter = (deptId) => {
    if (onSelectDepartment) {
      onSelectDepartment(deptId)
    } else {
      navigate(`/?department_id=${deptId}`)
    }
  }

  return (
    <div className="layout">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onOpenDepartments={() => setDeptModalOpen(true)}
      />
      <div className="main-content">
        <Navbar title={title} onMenuClick={() => setSidebarOpen(true)} />
        <main className="page-content">{children}</main>
      </div>
      <DepartmentsModal
        isOpen={deptModalOpen}
        onClose={() => setDeptModalOpen(false)}
        departments={departments}
        onSelectDepartment={handleDeptFilter}
      />
    </div>
  )
}
