import { useEffect, useState } from 'react'
import { api } from '../api/client'

function Admin() {
  const [stats, setStats] = useState({
    open_complaints: 0,
    pending_approval: 0,
  })

  const [sellers, setSellers] = useState([])
  const [complaints, setComplaints] = useState([])

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionError, setActionError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    document.title = 'Admin Panel | TekBazaar'
  }, [])

  useEffect(() => {
    async function loadAdminData() {
      try {
        setLoading(true)
        setError('')

        const [statsData, sellersData, complaintsData] =
          await Promise.all([
            api('/admin/stats'),
            api('/admin/sellers'),
            api('/admin/complaints'),
          ])

        setStats(statsData)
        setSellers(sellersData)
        setComplaints(complaintsData)
      } catch (err) {
        setError(err.message || 'Unable to load admin data')
      } finally {
        setLoading(false)
      }
    }

    loadAdminData()
  }, [])

  async function handleSellerAction(seller, action) {
    if (action === 'suspend') {
      const confirmed = window.confirm(
        `Are you sure you want to suspend ${seller.name}?`
      )

      if (!confirmed) return
    }

    try {
      setActionError('')
      setMessage('')

      await api(`/admin/sellers/${seller.id}/${action}`, {
        method: 'PATCH',
      })

      setSellers((current) =>
        current.map((item) =>
          item.id === seller.id
            ? {
                ...item,
                status: action === 'approve' ? 'active' : 'suspended',
                is_verified: action === 'approve' ? 1 : 0,
              }
            : item
        )
      )

      setMessage(
        action === 'approve'
          ? `${seller.name} has been approved.`
          : `${seller.name} has been suspended.`
      )

      if (seller.status === 'pending') {
  setStats((current) => ({
    ...current,
    pending_approval: Math.max(
      0,
      current.pending_approval - 1
    ),
  }))
}
    } catch (err) {
      setActionError(err.message || 'Seller update failed')
    }
  }

  async function handleComplaint(complaint) {
    try {
      setActionError('')
      setMessage('')

      await api(`/admin/complaints/${complaint.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'resolved' }),
      })

      setComplaints((current) =>
        current.map((item) =>
          item.id === complaint.id
            ? { ...item, status: 'resolved' }
            : item
        )
      )

      if (complaint.status === 'open') {
        setStats((current) => ({
          ...current,
          open_complaints: Math.max(
            0,
            current.open_complaints - 1
          ),
        }))
      }

      setMessage('Complaint marked as handled.')
    } catch (err) {
      setActionError(err.message || 'Complaint update failed')
    }
  }

  if (loading) {
    return <p>Loading admin panel...</p>
  }

  if (error) {
    return <p role="alert">Error: {error}</p>
  }

  return (
    <section className="admin-page">
      <div className="admin-heading">
        <h1>Admin Panel</h1>
        <p>Manage sellers and customer complaints.</p>
      </div>

      <section className="admin-stats" aria-label="Admin statistics">
        <article className="admin-stat-card">
          <h2>Open Complaints</h2>
          <p>{stats.open_complaints}</p>
        </article>

        <article className="admin-stat-card">
          <h2>Pending Seller Approvals</h2>
          <p>{stats.pending_approval}</p>
        </article>
      </section>

      {message && <p role="status" className="admin-success">{message}</p>}
      {actionError && <p role="alert" className="admin-error">{actionError}</p>}

      <section className="admin-section">
        <h2>Sellers</h2>

        {sellers.length === 0 ? (
          <p>No sellers found.</p>
        ) : (
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {sellers.map((seller) => (
                  <tr key={seller.id}>
                    <td data-label="Name">{seller.name}</td>
                    <td data-label="Email">{seller.email}</td>
                    <td data-label="Status">{seller.status}</td>
                    <td data-label="Actions">
                      {(seller.status === 'pending' ||
  seller.status === 'suspended') && (
                        <button
                          type="button"
                          onClick={() =>
                            handleSellerAction(seller, 'approve')
                          }
                        >
                          Approve
                        </button>
                      )}

                      {seller.status !== 'suspended' && (
                        <button
                          type="button"
                          className="button-danger"
                          onClick={() =>
                            handleSellerAction(seller, 'suspend')
                          }
                        >
                          Suspend
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="admin-section">
        <h2>Complaints</h2>

        {complaints.length === 0 ? (
          <p>No complaints found.</p>
        ) : (
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Reporter</th>
                  <th>About</th>
                  <th>Message</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {complaints.map((complaint) => (
                  <tr key={complaint.id}>
                    <td data-label="Reporter">{complaint.reporter_name}</td>
                    <td data-label="About">
                      {complaint.listing_title ||
                        complaint.seller_name ||
                        'Not specified'}
                    </td>
                    <td data-label="Message">{complaint.message}</td>
                    <td data-label="Status">{complaint.status}</td>
                    <td data-label="Action">
                      {complaint.status !== 'resolved' &&
                        complaint.status !== 'dismissed' && (
                          <button
                            type="button"
                            onClick={() => handleComplaint(complaint)}
                          >
                            Mark handled
                          </button>
                        )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </section>
  )
}

export default Admin
