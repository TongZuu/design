import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, X } from 'lucide-react';
import './AdminCRUD.css';

const AdminTransactions = () => {
  const [data, setData] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({});
  const [editingId, setEditingId] = useState(null);

  const table = 'pending_transactions';
  const pk = 'id';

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
      id: `TXN-${Date.now().toString().slice(-5)}`,
      memberIdNo: '', date: '', type: 'OPD', hospital: '', amount: 0, status: 'Processing'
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
    const isNum = ['amount'].includes(name);
    setFormData(prev => ({ ...prev, [name]: isNum ? Number(value) : value }));
  };

  return (
    <div className="admin-container">
      <div className="admin-header">
        <h1>Manage Pending Transactions</h1>
        <button className="btn-primary" onClick={handleAddNew}>
          <Plus size={20} /> Add Transaction
        </button>
      </div>

      <div className="admin-table-wrapper">
        <table className="admin-table">
          <thead>
            <tr>
              <th>TXN ID</th>
              <th>Member ID No</th>
              <th>Date</th>
              <th>Type</th>
              <th>Hospital</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {data.map(item => (
              <tr key={item.id}>
                <td>{item.id}</td>
                <td>{item.memberIdNo}</td>
                <td>{item.date}</td>
                <td>{item.type}</td>
                <td>{item.hospital}</td>
                <td>฿{item.amount.toLocaleString()}</td>
                <td>
                  <span className={`status-badge status-${item.status?.toLowerCase() || 'pending'}`}>
                    {item.status}
                  </span>
                </td>
                <td>
                  <div className="action-buttons">
                    <button className="btn-icon btn-edit" onClick={() => handleEdit(item)}>
                      <Edit2 size={16} />
                    </button>
                    <button className="btn-icon btn-delete" onClick={() => handleDelete(item.id)}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {data.length === 0 && (
              <tr>
                <td colSpan="8" style={{ textAlign: 'center' }}>No transactions found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>{editingId ? 'Edit Transaction' : 'Add New Transaction'}</h2>
              <button className="btn-close" onClick={() => setIsModalOpen(false)}>
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label>Transaction ID</label>
                  <input type="text" name="id" value={formData.id || ''} onChange={handleChange} required disabled={!!editingId} />
                </div>
                <div className="form-group">
                  <label>Member ID No</label>
                  <input type="text" name="memberIdNo" value={formData.memberIdNo || ''} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label>Date</label>
                  <input type="date" name="date" value={formData.date || ''} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label>Type</label>
                  <select name="type" value={formData.type || ''} onChange={handleChange} required>
                    <option value="OPD">OPD</option>
                    <option value="IPD">IPD</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Hospital</label>
                  <input type="text" name="hospital" value={formData.hospital || ''} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label>Amount</label>
                  <input type="number" name="amount" value={formData.amount || 0} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label>Status</label>
                  <select name="status" value={formData.status || ''} onChange={handleChange} required>
                    <option value="Processing">Processing</option>
                    <option value="Approved">Approved</option>
                    <option value="Rejected">Rejected</option>
                  </select>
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

export default AdminTransactions;
