import { useEffect, useState } from 'react'
import './App.css'

const API_URL = 'http://localhost:8080/api/patients'

function App() {
const [patients, setPatients] = useState([])
const [dashboardPatients, setDashboardPatients] = useState([])
const [dashboardLoading, setDashboardLoading] = useState(true)
const [loading, setLoading] = useState(true)
const [error, setError] = useState('')
const [selectedPatient, setSelectedPatient] = useState(null)
const [searchTerm, setSearchTerm] = useState('')
const [showFilters, setShowFilters] = useState(false)
const [showAddPatient, setShowAddPatient] = useState(false)
const [showEditPatient, setShowEditPatient] = useState(false)
const [editPatient, setEditPatient] = useState(null)
const [showDeletePatient, setShowDeletePatient] = useState(false)
const [activePage, setActivePage] = useState('dashboard')
const [appointmentFilter, setAppointmentFilter] = useState('all')
const [currentPage, setCurrentPage] = useState(0)
const [pageSize, setPageSize] = useState(10)
const [totalPages, setTotalPages] = useState(0)
const [totalElements, setTotalElements] = useState(0)
const [sortBy, setSortBy] = useState('id')
const [sortDirection, setSortDirection] = useState('asc')
const [reportData, setReportData] = useState(null)
const [reportLoading, setReportLoading] = useState(false)
const [reportError, setReportError] = useState('')

const [newPatient, setNewPatient] = useState({
  patientId: '',
  firstName: '',
  lastName: '',
  dateOfBirth: '',
  gender: '',
  bloodGroup: '',
  heightCm: '',
  weightKg: '',
  phone: '',
  email: '',
  address: '',
  guardianName: '',
  guardianPhone: '',
  registrationDate: '',
  status: 'ACTIVE',
  chiefComplaint: '',
  doctorName: '',
  appointmentDate: ''
})

const [filters, setFilters] = useState({
  gender: '',
  bloodGroup: '',
  doctorName: '',
  status: '',
  appointmentDate: ''
})

  useEffect(() => {
    fetchPatients()
    fetchRecentPatients()
    fetchPatientReport()
  }, [])

  const fetchPatients = async (
    name = searchTerm,
    appliedFilters = filters,
    page = currentPage,
    sortField = sortBy,
    direction = sortDirection,
    size = pageSize
  ) => {
    try {
      setLoading(true)
      setError('')

      const params = new URLSearchParams()
      params.append('page', String(page))
      params.append('size', String(size))
      params.append('sortBy', sortField)
      params.append('direction', direction)

      if (name.trim()) {
        params.append('name', name.trim())
      }

      if (appliedFilters.gender) {
        params.append('gender', appliedFilters.gender)
      }

      if (appliedFilters.bloodGroup) {
        params.append('bloodGroup', appliedFilters.bloodGroup)
      }

      if (appliedFilters.doctorName?.trim()) {
        params.append('doctorName', appliedFilters.doctorName.trim())
      }

      if (appliedFilters.status) {
        params.append('status', appliedFilters.status)
      }

      if (appliedFilters.appointmentDate) {
        params.append('appointmentDate', appliedFilters.appointmentDate)
      }

      const response = await fetch(`${API_URL}/filter?${params.toString()}`)

      if (!response.ok) {
        let message = 'Failed to fetch patients'
        try {
          const errorData = await response.json()
          message = errorData.message || message
        } catch {
          // Keep the default error message when the response has no JSON body.
        }
        throw new Error(message)
      }

      const data = await response.json()

      setPatients(data.content || [])
      setTotalPages(data.totalPages || 0)
      setTotalElements(data.totalElements || 0)
      setCurrentPage(data.number ?? page)
    } catch (err) {
      setError(err.message || 'Something went wrong while fetching patients')
      setPatients([])
      setTotalPages(0)
      setTotalElements(0)
    } finally {
      setLoading(false)
    }
  }

  const fetchRecentPatients = async () => {
    try {
      setDashboardLoading(true)
      const params = new URLSearchParams({
        page: '0',
        size: '5',
        sortBy: 'registrationDate',
        direction: 'desc'
      })
      const response = await fetch(`${API_URL}/filter?${params.toString()}`)
      if (!response.ok) {
        throw new Error('Unable to load recent patients')
      }
      const data = await response.json()
      setDashboardPatients(data.content || [])
    } catch (err) {
      setDashboardPatients([])
      console.error(err)
    } finally {
      setDashboardLoading(false)
    }
  }

  const fetchPatientReport = async () => {
    try {
      setReportLoading(true)
      setReportError('')

      const response = await fetch(`${API_URL}/reports/summary`)
      if (!response.ok) {
        let message = 'Failed to load patient reports'
        try {
          const errorData = await response.json()
          message = errorData.message || message
        } catch {
          // Use the default message if the response is not JSON.
        }
        throw new Error(message)
      }

      const data = await response.json()
      setReportData(data)
    } catch (err) {
      setReportError(err.message || 'Unable to load reports')
    } finally {
      setReportLoading(false)
    }
  }

  const filteredAppointments = patients
  .filter(patient => patient.appointmentDate)
  .filter(patient => {
    const appointmentDate = new Date(
      patient.appointmentDate + 'T00:00:00'
    )

    const today = new Date()
    today.setHours(0, 0, 0, 0)

    if (appointmentFilter === 'today') {
      return appointmentDate.getTime() === today.getTime()
    }

    if (appointmentFilter === 'upcoming') {
      return appointmentDate >= today
    }

    if (appointmentFilter === 'past') {
      return appointmentDate < today
    }

    return true
  })
  .sort(
    (a, b) =>
      new Date(a.appointmentDate) -
      new Date(b.appointmentDate)
  )

  return (
    <div className="app">

      {/* Sidebar */}
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">✚</div>
          <div>
            <h2>MedCare</h2>
            <span>Patient Management</span>
          </div>
        </div>

        <nav className="navigation">
          <button
            className={`nav-item ${
              activePage === 'dashboard' ? 'active' : ''
            }`}
            onClick={() => {
              setActivePage('dashboard')
              fetchRecentPatients()
            }}
          >
            <span>▣</span>
            Dashboard
          </button>

          <button
            className={`nav-item ${
              activePage === 'patients' ? 'active' : ''
            }`}
            onClick={() => {
              setActivePage('patients')
              setCurrentPage(0)
              fetchPatients(searchTerm, filters, 0)
            }}
          >
            <span>♙</span>
            Patients
          </button>

          <button
            className={`nav-item ${
              activePage === 'appointments' ? 'active' : ''
            }`}
            onClick={() => setActivePage('appointments')}
          >
            <span>◷</span>
            Appointments
          </button>

          <button
            className={`nav-item ${activePage === 'reports' ? 'active' : ''}`}
            onClick={() => {
              setActivePage('reports')
              fetchPatientReport()
            }}
          >
            <span>▤</span>
            Reports
          </button>
        </nav>

        <div className="sidebar-bottom">
          <div className="user-card">
            <div className="avatar">AD</div>
            <div>
              <strong>Admin</strong>
              <span>Hospital Admin</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        {(activePage === 'dashboard' || activePage === 'patients') && (
          <>

        {/* Header */}
        <header className="topbar">
          <div>
            <h1>{activePage === 'dashboard' ? 'Dashboard' : 'Patients'}</h1>
            <p>
              {activePage === 'dashboard'
                ? "Welcome back. Here's what's happening today."
                : 'Search, filter, sort and manage patient records.'}
            </p>
          </div>
        </header>

        {/* Dashboard statistics */}
        {activePage === 'dashboard' && (
        <section className="stats-grid">

          <div className="stat-card">
            <div className="stat-icon blue">♙</div>
            <div>
              <span>Total Patients</span>
              <strong>{reportData?.totalPatients ?? (reportLoading ? '…' : 0)}</strong>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon green">✓</div>
            <div>
              <span>Active Patients</span>
              <strong>{reportData?.activePatients ?? (reportLoading ? '…' : 0)}</strong>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon purple">◷</div>
            <div>
              <span>Appointments</span>
              <strong>{reportData?.upcomingAppointments ?? (reportLoading ? '…' : 0)}</strong>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon orange">+</div>
            <div>
              <span>New Patients</span>
              <strong>{reportData?.newPatients ?? (reportLoading ? '…' : 0)}</strong>
            </div>
          </div>

        </section>
        )}

        {/* Patient management list: available from Dashboard and Patients */}
        <section className="patients-section">

          <div className="section-header">
            <div>
              <h2>{activePage === 'dashboard' ? 'Recent Patients' : 'All Patients'}</h2>
              <p>
                {activePage === 'dashboard'
                  ? 'The five most recently registered patients'
                  : 'Manage and view patient information'}
              </p>
            </div>

            <div className="section-header-actions">
              {activePage === 'dashboard' && (
                <button
                  className="refresh-button"
                  onClick={() => {
                    fetchRecentPatients()
                    fetchPatientReport()
                  }}
                >
                  ↻ Refresh
                </button>
              )}
              {activePage === 'dashboard' && (
                <button
                  className="add-button"
                  onClick={() => setActivePage('patients')}
                >
                  View All Patients →
                </button>
              )}
              {activePage === 'patients' && (
                <button
                  className="add-button"
                  onClick={() => setShowAddPatient(true)}
                >
                  + Add Patient
                </button>
              )}
            </div>
          </div>

          {/* Search, filters and sorting are exclusive to the Patients page. */}
          {activePage === 'patients' && (
          <div className="toolbar">
            <div className="search-box">
              <span>⌕</span>
              <input
                type="text"
                placeholder="Search patients..."
                value={searchTerm}
                onChange={(event) => {
                  const value = event.target.value
                  setSearchTerm(value)
                  setCurrentPage(0)
                  fetchPatients(value, filters, 0)
                }}
              />
            </div>

            <button
              className="filter-button"
              onClick={() => setShowFilters(!showFilters)}
            >
              ⚙ Filter
            </button>

            <button
              className="refresh-button"
              onClick={() => {
                const emptyFilters = {
                  gender: '',
                  bloodGroup: '',
                  doctorName: '',
                  status: '',
                  appointmentDate: ''
                }
                setSearchTerm('')
                setFilters(emptyFilters)
                setCurrentPage(0)
                fetchPatients('', emptyFilters, 0)
              }}
            >
              ↻ Refresh
            </button>

            <div className="sorting-controls">
              <label htmlFor="patient-sort-by">Sort by</label>
              <select
                id="patient-sort-by"
                value={sortBy}
                onChange={(e) => {
                  const value = e.target.value
                  setSortBy(value)
                  setCurrentPage(0)
                  fetchPatients(searchTerm, filters, 0, value, sortDirection)
                }}
              >
                <option value="id">Default (ID)</option>
                <option value="patientId">Patient ID</option>
                <option value="firstName">First Name</option>
                <option value="lastName">Last Name</option>
                <option value="dateOfBirth">Date of Birth</option>
                <option value="gender">Gender</option>
                <option value="bloodGroup">Blood Group</option>
                <option value="doctorName">Doctor</option>
                <option value="appointmentDate">Appointment Date</option>
                <option value="registrationDate">Registration Date</option>
                <option value="status">Status</option>
              </select>

              <label htmlFor="patient-sort-direction">Order</label>
              <select
                id="patient-sort-direction"
                value={sortDirection}
                onChange={(e) => {
                  const value = e.target.value
                  setSortDirection(value)
                  setCurrentPage(0)
                  fetchPatients(searchTerm, filters, 0, sortBy, value)
                }}
              >
                <option value="asc">Ascending (A–Z / Oldest first)</option>
                <option value="desc">Descending (Z–A / Newest first)</option>
              </select>
            </div>
          </div>
          )}

          {activePage === 'patients' && showFilters && ( 
            <div className="filter-panel">

              <div className="filter-field">
                <label>Gender</label>

                <select
                  value={filters.gender}
                  onChange={(e) =>
                    setFilters({
                      ...filters,
                      gender: e.target.value
                    })
                  }
                >
                  <option value="">All Genders</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </select>
              </div>

              <div className="filter-field">
                <label>Blood Group</label>

                <select
                  value={filters.bloodGroup}
                  onChange={(e) =>
                    setFilters({
                      ...filters,
                      bloodGroup: e.target.value
                    })
                  }
                >
                  <option value="">All Blood Groups</option>
                  <option value="A+">A+</option>
                  <option value="A-">A-</option>
                  <option value="B+">B+</option>
                  <option value="B-">B-</option>
                  <option value="O+">O+</option>
                  <option value="O-">O-</option>
                  <option value="AB+">AB+</option>
                  <option value="AB-">AB-</option>
                </select>
              </div>

              <div className="filter-field">
                <label>Doctor</label>

                <input
                  type="text"
                  placeholder="Doctor name"
                  value={filters.doctorName}
                  onChange={(e) =>
                    setFilters({
                      ...filters,
                      doctorName: e.target.value
                    })
                  }
                />
              </div>

              <div className="filter-field">
                <label>Status</label>

                <select
                  value={filters.status}
                  onChange={(e) =>
                    setFilters({
                      ...filters,
                      status: e.target.value
                    })
                  }
                >
                  <option value="">All Statuses</option>
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="INACTIVE">INACTIVE</option>
                </select>
              </div>

              <div className="filter-field">
                <label>Appointment Date</label>

                <input
                  type="date"
                  value={filters.appointmentDate}
                  onChange={(e) =>
                    setFilters({
                      ...filters,
                      appointmentDate: e.target.value
                    })
                  }
                />
              </div>

              <div className="filter-actions">

                <button
                  className="apply-filter-button"
                  onClick={() => {
                    setCurrentPage(0)
                    fetchPatients(searchTerm, filters, 0)
                  }}
                >
                  Apply Filters
                </button>

                <button
                  className="clear-filter-button"
                  onClick={() => {
                    const emptyFilters = {
                      gender: '',
                      bloodGroup: '',
                      doctorName: '',
                      status: '',
                      appointmentDate: ''
                    }

                    setFilters(emptyFilters)
                    setSearchTerm('')
                    setCurrentPage(0)
                    fetchPatients('', emptyFilters, 0)
                  }}
                >
                  Clear
                </button>

              </div>      
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="error-message">
              ⚠ {error}
            </div>
          )}

          {/* Table */}
          <div className="table-container">

            {(activePage === 'dashboard' ? dashboardLoading : loading) ? (
              <div className="loading">
                Loading patients...
              </div>
            ) : (activePage === 'dashboard' ? dashboardPatients : patients).length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">♙</div>
                <h3>No patients found</h3>
                <p>
                  {searchTerm || Object.values(filters).some(Boolean)
                    ? 'No patients match your search or selected filters.'
                    : 'There are currently no patients in the system.'}
                </p>
              </div>
            ) : (
              <table>

                <thead>
                  <tr>
                    <th>Patient</th>
                    <th>Patient ID</th>
                    <th>Gender</th>
                    <th>Blood Group</th>
                    <th>Doctor</th>
                    <th>Appointment</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>

                  {(activePage === 'dashboard' ? dashboardPatients : patients).map((patient) => (
                    <tr key={patient.id}>

                      <td>
                        <div className="patient-info">
                          <div className="patient-avatar">
                            {patient.firstName?.charAt(0)}
                            {patient.lastName?.charAt(0)}
                          </div>

                          <div>
                            <strong>
                              {patient.firstName} {patient.lastName}
                            </strong>

                            <span>
                              {patient.email || 'No email'}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td>
                        <span className="patient-id">
                          {patient.patientId}
                        </span>
                      </td>

                      <td>{patient.gender}</td>

                      <td>
                        <span className="blood-group">
                          {patient.bloodGroup}
                        </span>
                      </td>

                      <td>{patient.doctorName}</td>

                      <td>
                        {patient.appointmentDate || 'Not scheduled'}
                      </td>

                      <td>
                        <span
                          className={`status ${
                            patient.status?.toLowerCase()
                          }`}
                        >
                          {patient.status}
                        </span>
                      </td>

                      <td>
                        <div className="action-menu">
                          <button
                            className="action-button"
                            onClick={(event) => {
                              event.stopPropagation()

                              const menu = event.currentTarget.nextElementSibling

                              document
                                .querySelectorAll('.action-dropdown')
                                .forEach((item) => {
                                  if (item !== menu) {
                                    item.classList.remove('show')
                                  }
                                })

                              menu.classList.toggle('show')
                            }}
                          >
                            ⋮
                          </button>

                          <div className="action-dropdown">

                            <button
                              onClick={() => {
                                setSelectedPatient(patient)
                              }}
                            >
                              👁 View Details
                            </button>

                            <button
                              onClick={() => {
                                setSelectedPatient(null)
                                setEditPatient({
                                  ...patient,
                                  heightCm: patient.heightCm ?? '',
                                  weightKg: patient.weightKg ?? '',
                                  registrationDate: patient.registrationDate
                                    ? patient.registrationDate.slice(0, 16)
                                    : '',
                                  appointmentDate: patient.appointmentDate ?? ''
                                })
                                setShowEditPatient(true)
                              }}
                            >
                              ✏️ Edit Patient
                            </button>

                            <button
                              className="delete-action"
                              onClick={() => {
                                setSelectedPatient(null)
                                setEditPatient({
                                  ...patient
                                })
                                setShowEditPatient(false)
                                setShowDeletePatient(true)
                              }}
                            >
                              🗑 Delete Patient
                            </button>

                          </div>
                        </div>
                      </td>

                    </tr>
                  ))}

                </tbody>

              </table>
            )}

          </div>
          
          {/* Pagination Controls */}
          {activePage === 'patients' && !loading && totalElements > 0 && (
            <div className="pagination-container">

              <div className="pagination-info">
                Showing {currentPage * pageSize + 1} to{' '}
                {Math.min((currentPage + 1) * pageSize, totalElements)}{' '}
                of {totalElements} patients
              </div>

              <div className="pagination-buttons">
                <label htmlFor="patient-page-size">Rows per page</label>
                <select
                  id="patient-page-size"
                  value={pageSize}
                  onChange={(e) => {
                    const value = Number(e.target.value)
                    setPageSize(value)
                    setCurrentPage(0)
                    fetchPatients(searchTerm, filters, 0, sortBy, sortDirection, value)
                  }}
                >
                  <option value={5}>5</option>
                  <option value={10}>10</option>
                  <option value={20}>20</option>
                  <option value={50}>50</option>
                </select>

                <button
                  disabled={currentPage === 0}
                  onClick={() =>
                    fetchPatients(searchTerm, filters, currentPage - 1, sortBy, sortDirection)
                  }
                >
                  Previous
                </button>

                <span>
                  Page {currentPage + 1} of {totalPages}
                </span>

                <button
                  disabled={currentPage >= totalPages - 1}
                  onClick={() =>
                    fetchPatients(searchTerm, filters, currentPage + 1, sortBy, sortDirection)
                  }
                >
                  Next
                </button>

              </div>
            </div>
          )}

        </section>
        {selectedPatient && (
          <div className="patient-modal-overlay">
            <div className="patient-modal">

              <div className="modal-header">
                <div>
                  <h2>Patient Details</h2>
                  <p>Complete patient information</p>
                </div>

                <button
                  className="modal-close"
                  onClick={() => setSelectedPatient(null)}
                >
                  ×
                </button>
              </div>

              <div className="patient-profile">
                <div className="large-patient-avatar">
                  {selectedPatient.firstName?.charAt(0)}
                  {selectedPatient.lastName?.charAt(0)}
                </div>

                <div>
                  <h3>
                    {selectedPatient.firstName} {selectedPatient.lastName}
                  </h3>
                  <span>{selectedPatient.patientId}</span>
                </div>
              </div>

              <div className="details-section">
                <h3>Personal Information</h3>

                <div className="details-grid">
                  <div>
                    <label>Date of Birth</label>
                    <p>{selectedPatient.dateOfBirth || '—'}</p>
                  </div>

                  <div>
                    <label>Gender</label>
                    <p>{selectedPatient.gender || '—'}</p>
                  </div>

                  <div>
                    <label>Blood Group</label>
                    <p>{selectedPatient.bloodGroup || '—'}</p>
                  </div>

                  <div>
                    <label>Height</label>
                    <p>
                      {selectedPatient.heightCm
                        ? `${selectedPatient.heightCm} cm`
                        : '—'}
                    </p>
                  </div>

                  <div>
                    <label>Weight</label>
                    <p>
                      {selectedPatient.weightKg
                        ? `${selectedPatient.weightKg} kg`
                        : '—'}
                    </p>
                  </div>

                  <div>
                    <label>Status</label>
                    <p>{selectedPatient.status || '—'}</p>
                  </div>
                </div>
              </div>

              <div className="details-section">
                <h3>Contact Information</h3>

                <div className="details-grid">
                  <div>
                    <label>Phone</label>
                    <p>{selectedPatient.phone || '—'}</p>
                  </div>

                  <div>
                    <label>Email</label>
                    <p>{selectedPatient.email || '—'}</p>
                  </div>

                  <div className="full-width">
                    <label>Address</label>
                    <p>{selectedPatient.address || '—'}</p>
                  </div>
                </div>
              </div>

              <div className="details-section">
                <h3>Guardian Information</h3>

                <div className="details-grid">
                  <div>
                    <label>Guardian Name</label>
                    <p>{selectedPatient.guardianName || '—'}</p>
                  </div>

                  <div>
                    <label>Guardian Phone</label>
                    <p>{selectedPatient.guardianPhone || '—'}</p>
                  </div>
                </div>
              </div>

              <div className="details-section">
                <h3>Medical Information</h3>

                <div className="details-grid">
                  <div>
                    <label>Doctor</label>
                    <p>{selectedPatient.doctorName || '—'}</p>
                  </div>

                  <div>
                    <label>Appointment Date</label>
                    <p>{selectedPatient.appointmentDate || '—'}</p>
                  </div>

                  <div className="full-width">
                    <label>Chief Complaint</label>
                    <p>{selectedPatient.chiefComplaint || '—'}</p>
                  </div>

                  <div className="full-width">
                    <label>Registration Date</label>
                    <p>{selectedPatient.registrationDate || '—'}</p>
                  </div>
                </div>
              </div>

            </div>
          </div>
        )}
        {showAddPatient && (
  <div className="patient-modal-overlay">

    <div className="patient-modal add-patient-modal">

      {/* Header */}
      <div className="modal-header">
        <div>
          <h2>Add New Patient</h2>
          <p>Enter the patient's information below</p>
        </div>

        <button
          className="modal-close"
          onClick={() => setShowAddPatient(false)}
        >
          ×
        </button>
      </div>

      {/* Form */}
      <form
        className="patient-form"
        onSubmit={async (event) => {
          event.preventDefault()

          try {
            setError('')

            const response = await fetch(API_URL, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json'
              },
              body: JSON.stringify({
                ...newPatient,
                heightCm: newPatient.heightCm
                  ? Number(newPatient.heightCm)
                  : null,
                weightKg: newPatient.weightKg
                  ? Number(newPatient.weightKg)
                  : null,
                registrationDate:
                  newPatient.registrationDate || null
              })
            })

            const data = await response.json()

            if (!response.ok) {
              if (data.errors) {
                const messages = Object.values(data.errors)
                throw new Error(messages.join(', '))
              }

              throw new Error(
                data.message || 'Failed to add patient'
              )
            }

            setShowAddPatient(false)

            setNewPatient({
              patientId: '',
              firstName: '',
              lastName: '',
              dateOfBirth: '',
              gender: '',
              bloodGroup: '',
              heightCm: '',
              weightKg: '',
              phone: '',
              email: '',
              address: '',
              guardianName: '',
              guardianPhone: '',
              registrationDate: '',
              status: 'ACTIVE',
              chiefComplaint: '',
              doctorName: '',
              appointmentDate: ''
            })

            await fetchPatients(searchTerm, filters)
                      await fetchRecentPatients()
                      await fetchPatientReport()
            await fetchRecentPatients()
            await fetchPatientReport()

          } catch (err) {
            setError(err.message)
          }
        }}
      >

        {/* Personal Information */}
        <div className="form-section">
          <h3>Personal Information</h3>

          <div className="form-grid">

            <div className="form-field">
              <label>Patient ID *</label>
              <input
                type="text"
                value={newPatient.patientId}
                onChange={(e) =>
                  setNewPatient({
                    ...newPatient,
                    patientId: e.target.value
                  })
                }
                required
              />
            </div>

            <div className="form-field">
              <label>First Name *</label>
              <input
                type="text"
                value={newPatient.firstName}
                onChange={(e) =>
                  setNewPatient({
                    ...newPatient,
                    firstName: e.target.value
                  })
                }
                required
              />
            </div>

            <div className="form-field">
              <label>Last Name *</label>
              <input
                type="text"
                value={newPatient.lastName}
                onChange={(e) =>
                  setNewPatient({
                    ...newPatient,
                    lastName: e.target.value
                  })
                }
                required
              />
            </div>

            <div className="form-field">
              <label>Date of Birth *</label>
              <input
                type="date"
                value={newPatient.dateOfBirth}
                onChange={(e) =>
                  setNewPatient({
                    ...newPatient,
                    dateOfBirth: e.target.value
                  })
                }
                required
              />
            </div>

            <div className="form-field">
              <label>Gender *</label>
              <select
                value={newPatient.gender}
                onChange={(e) =>
                  setNewPatient({
                    ...newPatient,
                    gender: e.target.value
                  })
                }
                required
              >
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="form-field">
              <label>Blood Group *</label>
              <select
                value={newPatient.bloodGroup}
                onChange={(e) =>
                  setNewPatient({
                    ...newPatient,
                    bloodGroup: e.target.value
                  })
                }
                required
              >
                <option value="">Select Blood Group</option>
                <option value="A+">A+</option>
                <option value="A-">A-</option>
                <option value="B+">B+</option>
                <option value="B-">B-</option>
                <option value="O+">O+</option>
                <option value="O-">O-</option>
                <option value="AB+">AB+</option>
                <option value="AB-">AB-</option>
              </select>
            </div>

            <div className="form-field">
              <label>Height (cm)</label>
              <input
                type="number"
                step="0.1"
                value={newPatient.heightCm}
                onChange={(e) =>
                  setNewPatient({
                    ...newPatient,
                    heightCm: e.target.value
                  })
                }
              />
            </div>

            <div className="form-field">
              <label>Weight (kg)</label>
              <input
                type="number"
                step="0.1"
                value={newPatient.weightKg}
                onChange={(e) =>
                  setNewPatient({
                    ...newPatient,
                    weightKg: e.target.value
                  })
                }
              />
            </div>

          </div>
        </div>

        {/* Contact Information */}
        <div className="form-section">
          <h3>Contact Information</h3>

          <div className="form-grid">

            <div className="form-field">
              <label>Phone *</label>
              <input
                type="tel"
                placeholder="10-digit mobile number"
                value={newPatient.phone}
                onChange={(e) =>
                  setNewPatient({
                    ...newPatient,
                    phone: e.target.value
                  })
                }
                required
              />
            </div>

            <div className="form-field">
              <label>Email</label>
              <input
                type="email"
                value={newPatient.email}
                onChange={(e) =>
                  setNewPatient({
                    ...newPatient,
                    email: e.target.value
                  })
                }
              />
            </div>

            <div className="form-field full-width">
              <label>Address</label>
              <textarea
                rows="2"
                value={newPatient.address}
                onChange={(e) =>
                  setNewPatient({
                    ...newPatient,
                    address: e.target.value
                  })
                }
              />
            </div>

          </div>
        </div>

        {/* Guardian Information */}
        <div className="form-section">
          <h3>Guardian Information</h3>

          <div className="form-grid">

            <div className="form-field">
              <label>Guardian Name</label>
              <input
                type="text"
                value={newPatient.guardianName}
                onChange={(e) =>
                  setNewPatient({
                    ...newPatient,
                    guardianName: e.target.value
                  })
                }
              />
            </div>

            <div className="form-field">
              <label>Guardian Phone</label>
              <input
                type="tel"
                value={newPatient.guardianPhone}
                onChange={(e) =>
                  setNewPatient({
                    ...newPatient,
                    guardianPhone: e.target.value
                  })
                }
              />
            </div>

          </div>
        </div>

        {/* Medical Information */}
        <div className="form-section">
          <h3>Medical Information</h3>

          <div className="form-grid">

            <div className="form-field">
              <label>Status *</label>
              <select
                value={newPatient.status}
                onChange={(e) =>
                  setNewPatient({
                    ...newPatient,
                    status: e.target.value
                  })
                }
                required
              >
                <option value="ACTIVE">ACTIVE</option>
                <option value="INACTIVE">INACTIVE</option>
              </select>
            </div>

            <div className="form-field">
              <label>Doctor Name *</label>
              <input
                type="text"
                value={newPatient.doctorName}
                onChange={(e) =>
                  setNewPatient({
                    ...newPatient,
                    doctorName: e.target.value
                  })
                }
                required
              />
            </div>

            <div className="form-field">
              <label>Appointment Date</label>
              <input
                type="date"
                value={newPatient.appointmentDate}
                onChange={(e) =>
                  setNewPatient({
                    ...newPatient,
                    appointmentDate: e.target.value
                  })
                }
              />
            </div>

            <div className="form-field full-width">
              <label>Chief Complaint</label>
              <textarea
                rows="3"
                value={newPatient.chiefComplaint}
                onChange={(e) =>
                  setNewPatient({
                    ...newPatient,
                    chiefComplaint: e.target.value
                  })
                }
              />
            </div>

          </div>
        </div>

        {/* Form Buttons */}
        <div className="form-actions">

          <button
            type="button"
            className="cancel-button"
            onClick={() => setShowAddPatient(false)}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="save-patient-button"
          >
            Save Patient
          </button>

        </div>

      </form>

    </div>
  </div>
)}
      {showEditPatient && editPatient && (
  <div className="patient-modal-overlay">

    <div className="patient-modal add-patient-modal">

      {/* Header */}
      <div className="modal-header">
        <div>
          <h2>Edit Patient</h2>
          <p>Update the patient's information</p>
        </div>

        <button
          className="modal-close"
          onClick={() => {
            setShowEditPatient(false)
            setEditPatient(null)
          }}
        >
          ×
        </button>
      </div>

      <form
        className="patient-form"
        onSubmit={async (event) => {
          event.preventDefault()

          try {
            setError('')

            const response = await fetch(
              `${API_URL}/${editPatient.id}`,
              {
                method: 'PUT',
                headers: {
                  'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                  ...editPatient,
                  heightCm: editPatient.heightCm
                    ? Number(editPatient.heightCm)
                    : null,
                  weightKg: editPatient.weightKg
                    ? Number(editPatient.weightKg)
                    : null,
                  registrationDate:
                    editPatient.registrationDate || null
                })
              }
            )

            const data = await response.json()

            if (!response.ok) {
              if (data.errors) {
                const messages = Object.values(data.errors)
                throw new Error(messages.join(', '))
              }

              throw new Error(
                data.message || 'Failed to update patient'
              )
            }

            setShowEditPatient(false)
            setEditPatient(null)

            await fetchPatients(searchTerm, filters)
            await fetchRecentPatients()
            await fetchPatientReport()

          } catch (err) {
            setError(err.message)
          }
        }}
      >

        {/* Personal Information */}
        <div className="form-section">
          <h3>Personal Information</h3>

          <div className="form-grid">

            <div className="form-field">
              <label>Patient ID *</label>
              <input
                type="text"
                value={editPatient.patientId || ''}
                onChange={(e) =>
                  setEditPatient({
                    ...editPatient,
                    patientId: e.target.value
                  })
                }
                required
              />
            </div>

            <div className="form-field">
              <label>First Name *</label>
              <input
                type="text"
                value={editPatient.firstName || ''}
                onChange={(e) =>
                  setEditPatient({
                    ...editPatient,
                    firstName: e.target.value
                  })
                }
                required
              />
            </div>

            <div className="form-field">
              <label>Last Name *</label>
              <input
                type="text"
                value={editPatient.lastName || ''}
                onChange={(e) =>
                  setEditPatient({
                    ...editPatient,
                    lastName: e.target.value
                  })
                }
                required
              />
            </div>

            <div className="form-field">
              <label>Date of Birth *</label>
              <input
                type="date"
                value={editPatient.dateOfBirth || ''}
                onChange={(e) =>
                  setEditPatient({
                    ...editPatient,
                    dateOfBirth: e.target.value
                  })
                }
                required
              />
            </div>

            <div className="form-field">
              <label>Gender *</label>
              <select
                value={editPatient.gender || ''}
                onChange={(e) =>
                  setEditPatient({
                    ...editPatient,
                    gender: e.target.value
                  })
                }
                required
              >
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="form-field">
              <label>Blood Group *</label>
              <select
                value={editPatient.bloodGroup || ''}
                onChange={(e) =>
                  setEditPatient({
                    ...editPatient,
                    bloodGroup: e.target.value
                  })
                }
                required
              >
                <option value="">Select Blood Group</option>
                <option value="A+">A+</option>
                <option value="A-">A-</option>
                <option value="B+">B+</option>
                <option value="B-">B-</option>
                <option value="O+">O+</option>
                <option value="O-">O-</option>
                <option value="AB+">AB+</option>
                <option value="AB-">AB-</option>
              </select>
            </div>

            <div className="form-field">
              <label>Height (cm)</label>
              <input
                type="number"
                step="0.1"
                value={editPatient.heightCm ?? ''}
                onChange={(e) =>
                  setEditPatient({
                    ...editPatient,
                    heightCm: e.target.value
                  })
                }
              />
            </div>

            <div className="form-field">
              <label>Weight (kg)</label>
              <input
                type="number"
                step="0.1"
                value={editPatient.weightKg ?? ''}
                onChange={(e) =>
                  setEditPatient({
                    ...editPatient,
                    weightKg: e.target.value
                  })
                }
              />
            </div>

          </div>
        </div>

        {/* Contact Information */}
        <div className="form-section">
          <h3>Contact Information</h3>

          <div className="form-grid">

            <div className="form-field">
              <label>Phone *</label>
              <input
                type="tel"
                value={editPatient.phone || ''}
                onChange={(e) =>
                  setEditPatient({
                    ...editPatient,
                    phone: e.target.value
                  })
                }
                required
              />
            </div>

            <div className="form-field">
              <label>Email</label>
              <input
                type="email"
                value={editPatient.email || ''}
                onChange={(e) =>
                  setEditPatient({
                    ...editPatient,
                    email: e.target.value
                  })
                }
              />
            </div>

            <div className="form-field full-width">
              <label>Address</label>
              <textarea
                rows="2"
                value={editPatient.address || ''}
                onChange={(e) =>
                  setEditPatient({
                    ...editPatient,
                    address: e.target.value
                  })
                }
              />
            </div>

          </div>
        </div>

        {/* Guardian Information */}
        <div className="form-section">
          <h3>Guardian Information</h3>

          <div className="form-grid">

            <div className="form-field">
              <label>Guardian Name</label>
              <input
                type="text"
                value={editPatient.guardianName || ''}
                onChange={(e) =>
                  setEditPatient({
                    ...editPatient,
                    guardianName: e.target.value
                  })
                }
              />
            </div>

            <div className="form-field">
              <label>Guardian Phone</label>
              <input
                type="tel"
                value={editPatient.guardianPhone || ''}
                onChange={(e) =>
                  setEditPatient({
                    ...editPatient,
                    guardianPhone: e.target.value
                  })
                }
              />
            </div>

          </div>
        </div>

        {/* Medical Information */}
        <div className="form-section">
                <h3>Medical Information</h3>

                <div className="form-grid">

                  <div className="form-field">
                    <label>Status *</label>
                    <select
                      value={editPatient.status || ''}
                      onChange={(e) =>
                        setEditPatient({
                          ...editPatient,
                          status: e.target.value
                        })
                      }
                      required
                    >
                      <option value="ACTIVE">ACTIVE</option>
                      <option value="INACTIVE">INACTIVE</option>
                    </select>
                  </div>

                  <div className="form-field">
                    <label>Doctor Name *</label>
                    <input
                      type="text"
                      value={editPatient.doctorName || ''}
                      onChange={(e) =>
                        setEditPatient({
                          ...editPatient,
                          doctorName: e.target.value
                        })
                      }
                      required
                    />
                  </div>

                  <div className="form-field">
                    <label>Appointment Date</label>
                    <input
                      type="date"
                      value={editPatient.appointmentDate || ''}
                      onChange={(e) =>
                        setEditPatient({
                          ...editPatient,
                          appointmentDate: e.target.value
                        })
                      }
                    />
                  </div>

                  <div className="form-field">
                    <label>Registration Date</label>
                    <input
                      type="datetime-local"
                      value={editPatient.registrationDate || ''}
                      onChange={(e) =>
                        setEditPatient({
                          ...editPatient,
                          registrationDate: e.target.value
                        })
                      }
                    />
                  </div>

                  <div className="form-field full-width">
                    <label>Chief Complaint</label>
                    <textarea
                      rows="3"
                      value={editPatient.chiefComplaint || ''}
                      onChange={(e) =>
                        setEditPatient({
                          ...editPatient,
                          chiefComplaint: e.target.value
                        })
                      }
                    />
                  </div>

                </div>
              </div>

              {/* Buttons */}
              <div className="form-actions">

                <button
                  type="button"
                  className="cancel-button"
                  onClick={() => {
                    setShowEditPatient(false)
                    setEditPatient(null)
                  }}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="save-patient-button"
                >
                  Update Patient
                </button>

              </div>

            </form>

          </div>
        </div>
      )}

      {showDeletePatient && editPatient && (
        <div className="patient-modal-overlay">

          <div className="delete-modal">

            <div className="delete-icon">
              🗑
            </div>

            <h2>Delete Patient?</h2>

            <p>
              Are you sure you want to delete
              <strong>
                {' '}
                {editPatient.firstName} {editPatient.lastName}
              </strong>
              ?
            </p>

            <span className="delete-warning">
              This action cannot be undone.
            </span>

            <div className="delete-modal-actions">

              <button
                className="cancel-button"
                onClick={() => {
                  setShowDeletePatient(false)
                  setEditPatient(null)
                }}
              >
                Cancel
              </button>

              <button
                className="confirm-delete-button"
                onClick={async () => {

                  try {
                    setError('')

                    const response = await fetch(
                      `${API_URL}/${editPatient.id}`,
                      {
                        method: 'DELETE'
                      }
                    )

                    if (!response.ok) {
                      const data = await response.json()
                      throw new Error(
                        data.message || 'Failed to delete patient'
                      )
                    }

                    setShowDeletePatient(false)
                    setEditPatient(null)

                    await fetchPatients(searchTerm, filters)

                  } catch (err) {
                    setError(err.message)
                  }

                }}
              >
                Delete Patient
              </button>

            </div>

          </div>

        </div>
      )}
          </>
        )}

        {activePage === 'appointments' && (
          <>
            <header className="topbar">
              <div>
                <h1>Appointments</h1>
                <p>Manage and view patient appointments.</p>
              </div>
            </header>

            <section className="patients-section">
              <div className="section-header">
                <div>
                  <h2>Scheduled Appointments ({filteredAppointments.length})</h2>
                  <p>View all patient appointments</p>
                </div>

                <div className="appointment-filters">
                  <button
                    className={`appointment-filter ${
                      appointmentFilter === 'all' ? 'active' : ''
                    }`}
                    onClick={() => setAppointmentFilter('all')}
                  >
                    All
                  </button>

                  <button
                    className={`appointment-filter ${
                      appointmentFilter === 'today' ? 'active' : ''
                    }`}
                    onClick={() => setAppointmentFilter('today')}
                  >
                    Today
                  </button>

                  <button
                    className={`appointment-filter ${
                      appointmentFilter === 'upcoming' ? 'active' : ''
                    }`}
                    onClick={() => setAppointmentFilter('upcoming')}
                  >
                    Upcoming
                  </button>

                  <button
                    className={`appointment-filter ${
                      appointmentFilter === 'past' ? 'active' : ''
                    }`}
                    onClick={() => setAppointmentFilter('past')}
                  >
                    Past
                  </button>
                </div>
              </div>

              <div className="table-container">
                <table className="patients-table">
                  <thead>
                    <tr>
                      <th>Patient</th>
                      <th>Patient ID</th>
                      <th>Doctor</th>
                      <th>Appointment Date</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredAppointments.map(patient => (
                        <tr key={patient.id}>
                          <td>
                            <strong>
                              {patient.firstName} {patient.lastName}
                            </strong>
                          </td>

                          <td>{patient.patientId}</td>

                          <td>{patient.doctorName || 'Not assigned'}</td>

                          <td>
                            {new Date(
                              patient.appointmentDate + 'T00:00:00'
                            ).toLocaleDateString('en-IN', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric'
                            })}
                          </td>

                          <td>
                            <span
                              className={`status-badge ${
                                patient.status?.toLowerCase()
                              }`}
                            >
                              {patient.status}
                            </span>
                          </td>
                          
                          <td>
                            <button
                              className="appointment-view-button"
                              onClick={() => setSelectedPatient(patient)}
                            >
                              View
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </section>

            {selectedPatient && (
              <div className="patient-modal-overlay">
                <div className="patient-modal">

                  <div className="modal-header">
                    <div>
                      <h2>Appointment Details</h2>
                      <p>Patient appointment information</p>
                    </div>

                    <button
                      className="modal-close"
                      onClick={() => setSelectedPatient(null)}
                    >
                      ×
                    </button>
                  </div>

                  <div className="patient-profile">
                    <div className="large-patient-avatar">
                      {selectedPatient.firstName?.charAt(0)}
                      {selectedPatient.lastName?.charAt(0)}
                    </div>

                    <div>
                      <h3>
                        {selectedPatient.firstName} {selectedPatient.lastName}
                      </h3>
                      <span>{selectedPatient.patientId}</span>
                    </div>
                  </div>

                  <div className="details-section">
                    <h3>Appointment Information</h3>

                    <div className="details-grid">

                      <div>
                        <label>Doctor</label>
                        <p>{selectedPatient.doctorName || '—'}</p>
                      </div>

                      <div>
                        <label>Appointment Date</label>
                        <p>{selectedPatient.appointmentDate || '—'}</p>
                      </div>

                      <div>
                        <label>Status</label>
                        <p>{selectedPatient.status || '—'}</p>
                      </div>

                      <div>
                        <label>Chief Complaint</label>
                        <p>{selectedPatient.chiefComplaint || '—'}</p>
                      </div>

                    </div>
                  </div>

                  <div className="details-section">
                    <h3>Contact Information</h3>

                    <div className="details-grid">

                      <div>
                        <label>Phone</label>
                        <p>{selectedPatient.phone || '—'}</p>
                      </div>

                      <div>
                        <label>Email</label>
                        <p>{selectedPatient.email || '—'}</p>
                      </div>

                    </div>
                  </div>

                  <div className="modal-actions">
                    <button
                      className="appointment-edit-button"
                      onClick={() => {
                        setEditPatient({
                          ...selectedPatient,
                          heightCm: selectedPatient.heightCm ?? '',
                          weightKg: selectedPatient.weightKg ?? '',
                          registrationDate: selectedPatient.registrationDate
                            ? selectedPatient.registrationDate.slice(0, 16)
                            : '',
                          appointmentDate: selectedPatient.appointmentDate ?? ''
                        })

                        setSelectedPatient(null)
                        setActivePage('dashboard')
                        setShowEditPatient(true)
                      }}
                    >
                      ✏️ Edit Appointment
                    </button>
                  </div>

                </div>
              </div>
            )}

          </>
        )}
        {activePage === 'reports' && (
          <>
            <header className="topbar">
              <div>
                <h1>Reports</h1>
                <p>Database-wide patient and appointment statistics.</p>
              </div>
              <button
                className="refresh-button"
                onClick={fetchPatientReport}
                disabled={reportLoading}
              >
                {reportLoading ? 'Loading...' : '↻ Refresh'}
              </button>
            </header>

            <section className="reports-page">
              {reportLoading && !reportData ? (
                <div className="report-panel">Loading patient reports...</div>
              ) : reportError ? (
                <div className="report-panel report-error">
                  <h3>Unable to load reports</h3>
                  <p>{reportError}</p>
                  <button className="add-button" onClick={fetchPatientReport}>
                    Try Again
                  </button>
                </div>
              ) : reportData ? (
                <>
                  <div className="reports-intro">
                    <h2>Patient Overview</h2>
                    <p>
                      These figures are calculated across all patient records
                      in the database, not just the current Patients page.
                    </p>
                  </div>

                  <div className="reports-summary-grid">
                    <article className="report-summary-card">
                      <span>Total patients</span>
                      <strong>{reportData.totalPatients ?? 0}</strong>
                    </article>
                    <article className="report-summary-card">
                      <span>Active patients</span>
                      <strong>{reportData.activePatients ?? 0}</strong>
                    </article>
                    <article className="report-summary-card">
                      <span>Other statuses</span>
                      <strong>{reportData.otherStatuses ?? 0}</strong>
                    </article>
                    <article className="report-summary-card">
                      <span>Upcoming appointments</span>
                      <strong>{reportData.upcomingAppointments ?? 0}</strong>
                    </article>
                  </div>

                  <div className="reports-grid">
                    <section className="report-panel">
                      <h3>Patient status</h3>
                      {[
                        { label: 'Active', count: reportData.activePatients ?? 0 },
                        { label: 'Other statuses', count: reportData.otherStatuses ?? 0 }
                      ].map(item => (
                        <div className="report-bar-row" key={item.label}>
                          <div className="report-bar-label">
                            <span>{item.label}</span>
                            <strong>{item.count}</strong>
                          </div>
                          <div className="report-bar-track">
                            <div
                              className="report-bar-fill"
                              style={{
                                width: `${reportData.totalPatients
                                  ? (item.count / reportData.totalPatients) * 100
                                  : 0}%`
                              }}
                            />
                          </div>
                        </div>
                      ))}
                    </section>

                    <section className="report-panel">
                      <h3>Gender distribution</h3>
                      {Object.entries(reportData.genderDistribution || {}).length > 0 ? (
                        Object.entries(reportData.genderDistribution).map(([gender, count]) => (
                          <div className="report-bar-row" key={gender}>
                            <div className="report-bar-label">
                              <span>{gender}</span>
                              <strong>{count}</strong>
                            </div>
                            <div className="report-bar-track">
                              <div
                                className="report-bar-fill"
                                style={{
                                  width: `${reportData.totalPatients
                                    ? (count / reportData.totalPatients) * 100
                                    : 0}%`
                                }}
                              />
                            </div>
                          </div>
                        ))
                      ) : (
                        <p className="reports-note">No gender data available.</p>
                      )}
                    </section>

                    <section className="report-panel report-panel-wide">
                      <h3>Blood group distribution</h3>
                      <div className="report-blood-groups">
                        {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(group => (
                          <div className="blood-group-report" key={group}>
                            <span>{group}</span>
                            <strong>
                              {(reportData.bloodGroupDistribution || {})[group] ?? 0}
                            </strong>
                          </div>
                        ))}
                      </div>
                    </section>
                  </div>
                </>
              ) : (
                <div className="report-panel">
                  <p>No report data is available yet.</p>
                  <button className="add-button" onClick={fetchPatientReport}>
                    Load Reports
                  </button>
                </div>
              )}
            </section>
          </>
        )}

      </main>
    </div>
  )
}

export default App