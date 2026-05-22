import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, X } from 'lucide-react';
import './AdminCRUD.css';

const AdminClaims = () => {
  const [data, setData] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({});
  const [editingId, setEditingId] = useState(null);

  const table = 'claims';
  const pk = 'claimId';

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const res = await fetch(`/api/admin/${table}`);
      const result = await res.json();
      setData(result);
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this record?')) {
      try {
        await fetch(`/api/admin/${table}/${id}`, { method: 'DELETE' });
        fetchData();
      } catch (error) {
        console.error('Error deleting data:', error);
      }
    }
  };

  const handleEdit = (item) => {
    setFormData(item);
    setEditingId(item[pk]);
    setIsModalOpen(true);
  };

  const handleAddNew = () => {
    setFormData({
      claimId: `CLM-${Date.now().toString().slice(-6)}`,
      patientName: '', type: 'OPD', date: '', amount: 0, status: 'Pending', documentsUploaded: 0
    });
    setEditingId(null);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const method = editingId ? 'PUT' : 'POST';
    const url = editingId ? `/api/admin/${table}/${editingId}` : `/api/admin/${table}`;
    
    try {
      await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      setIsModalOpen(false);
      fetchData();
    } catch (error) {
      console.error('Error saving data:', error);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    const isNum = ['amount', 'documentsUploaded'].includes(name);
    setFormData(prev => ({ ...prev, [name]: isNum ? Number(value) : value }));
  };

  return (
    <div className="admin-container">
      <div className="admin-header">
        <h1>Manage Claims</h1>
        <button className="btn-primary" onClick={handleAddNew}>
          <Plus size={20} /> Add Claim
        </button>
      </div>

      <div className="admin-table-wrapper">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Claim ID</th>
              <th>Patient Name</th>
              <th>Type</th>
              <th>Date</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Docs</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {data.map(item => (
              <tr key={item.claimId}>
                <td>{item.claimId}</td>
                <td>{item.patientName}</td>
                <td>{item.type}</td>
                <td>{item.date}</td>
                <td>฿{item.amount?.toLocaleString()}</td>
                <td>
                  <span className={`status-badge status-${item.status?.toLowerCase().replace(' ', '-') || 'pending'}`}>
                    {item.status}
                  </span>
                </td>
                <td>{item.documentsUploaded ? 'Yes' : 'No'}</td>
                <td>
                  <div className="action-buttons">
                    <button className="btn-icon btn-edit" onClick={() => handleEdit(item)}>
                      <Edit2 size={16} />
                    </button>
                    <button className="btn-icon btn-delete" onClick={() => handleDelete(item.claimId)}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {data.length === 0 && (
              <tr>
                <td colSpan="8" style={{ textAlign: 'center' }}>No claims found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>{editingId ? 'Edit Claim' : 'Add New Claim'}</h2>
              <button className="btn-close" onClick={() => setIsModalOpen(false)}>
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label>Claim ID</label>
                  <input type="text" name="claimId" value={formData.claimId || ''} onChange={handleChange} required disabled={!!editingId} />
                </div>
                <div className="form-group">
                  <label>Patient Name</label>
                  <input type="text" name="patientName" value={formData.patientName || ''} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label>Type</label>
                  <select name="type" value={formData.type || ''} onChange={handleChange} required>
                    <option value="OPD">OPD</option>
                    <option value="IPD">IPD</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Date</label>
                  <input type="date" name="date" value={formData.date || ''} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label>Amount</label>
                  <input type="number" name="amount" value={formData.amount || 0} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label>Status</label>
                  <select name="status" value={formData.status || ''} onChange={handleChange} required>
                    <option value="Pending">Pending</option>
                    <option value="Processing">Processing</option>
                    <option value="Required Documents">Required Documents</option>
                    <option value="Approved">Approved</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Docs Uploaded (0 or 1)</label>
                  <input type="number" name="documentsUploaded" min="0" max="1" value={formData.documentsUploaded || 0} onChange={handleChange} />
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={() => setIsModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn-primary">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminClaims;
