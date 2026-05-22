import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, X } from 'lucide-react';
import './AdminCRUD.css';

const AdminBills = () => {
  const [data, setData] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({});
  const [editingId, setEditingId] = useState(null);
  
  // New state for claim selection
  const [availableClaims, setAvailableClaims] = useState([]);
  const [selectedClaimIds, setSelectedClaimIds] = useState([]);

  const table = 'bills';
  const pk = 'billNo';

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

  const handleEdit = async (item) => {
    setFormData(item);
    setEditingId(item[pk]);
    
    try {
      // Fetch unbilled and currently linked claims
      const [unbilledRes, linkedRes] = await Promise.all([
        fetch('/api/admin/claims/unbilled'),
        fetch(`/api/admin/bills/${item[pk]}/claims`)
      ]);
      const unbilled = await unbilledRes.json();
      const linked = await linkedRes.json();
      
      setAvailableClaims([...linked, ...unbilled]);
      setSelectedClaimIds(linked.map(c => c.claimId));
    } catch (e) {
      console.error(e);
    }
    
    setIsModalOpen(true);
  };

  const handleAddNew = async () => {
    setFormData({
      billNo: `INV-HOSP-${Date.now().toString().slice(-4)}`,
      submitDate: '', totalAmount: 0, claimCount: 0, status: 'Processing', paidDate: ''
    });
    setEditingId(null);
    setSelectedClaimIds([]);
    
    try {
      const res = await fetch('/api/admin/claims/unbilled');
      const claims = await res.json();
      setAvailableClaims(claims);
    } catch (e) {
      console.error(e);
    }
    
    setIsModalOpen(true);
  };

  const handleClaimSelection = (claimId, amount, isSelected) => {
    let newSelected = [...selectedClaimIds];
    if (isSelected) {
      newSelected.push(claimId);
    } else {
      newSelected = newSelected.filter(id => id !== claimId);
    }
    setSelectedClaimIds(newSelected);
    
    const selectedClaimsData = availableClaims.filter(c => newSelected.includes(c.claimId));
    const total = selectedClaimsData.reduce((sum, c) => sum + (c.amount || 0), 0);
    setFormData(prev => ({ ...prev, totalAmount: total, claimCount: newSelected.length }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const method = editingId ? 'PUT' : 'POST';
    const url = editingId ? `/api/admin/${table}/${editingId}` : `/api/admin/${table}`;
    
    // Convert empty string back to null for paidDate if needed
    const payload = { ...formData, claimIds: selectedClaimIds };
    if (!payload.paidDate) payload.paidDate = null;

    try {
      await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      setIsModalOpen(false);
      fetchData();
    } catch (error) {
      console.error('Error saving data:', error);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    // Don't parse totalAmount/claimCount manually if they are readOnly, but just in case
    const isNum = ['totalAmount', 'claimCount'].includes(name);
    setFormData(prev => ({ ...prev, [name]: isNum ? Number(value) : value }));
  };

  return (
    <div className="admin-container">
      <div className="admin-header">
        <h1>Manage Hospital Bills</h1>
        <button className="btn-primary" onClick={handleAddNew}>
          <Plus size={20} /> Add Bill
        </button>
      </div>

      <div className="admin-table-wrapper">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Bill No</th>
              <th>Submit Date</th>
              <th>Total Amount</th>
              <th>Claims</th>
              <th>Status</th>
              <th>Paid Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {data.map(item => (
              <tr key={item.billNo}>
                <td>{item.billNo}</td>
                <td>{item.submitDate}</td>
                <td>฿{item.totalAmount?.toLocaleString()}</td>
                <td>{item.claimCount}</td>
                <td>
                  <span className={`status-badge status-${item.status?.toLowerCase() || 'pending'}`}>
                    {item.status}
                  </span>
                </td>
                <td>{item.paidDate || '-'}</td>
                <td>
                  <div className="action-buttons">
                    <button className="btn-icon btn-edit" onClick={() => handleEdit(item)}>
                      <Edit2 size={16} />
                    </button>
                    <button className="btn-icon btn-delete" onClick={() => handleDelete(item.billNo)}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {data.length === 0 && (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center' }}>No bills found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '700px' }}>
            <div className="modal-header">
              <h2>{editingId ? 'Edit Bill' : 'Add New Bill'}</h2>
              <button className="btn-close" onClick={() => setIsModalOpen(false)}>
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label>Bill No</label>
                  <input type="text" name="billNo" value={formData.billNo || ''} onChange={handleChange} required disabled={!!editingId} />
                </div>
                <div className="form-group">
                  <label>Submit Date</label>
                  <input type="date" name="submitDate" value={formData.submitDate || ''} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label>Total Amount (Auto-calculated)</label>
                  <input type="number" name="totalAmount" value={formData.totalAmount || 0} readOnly style={{ backgroundColor: '#f5f5f5' }} />
                </div>
                <div className="form-group">
                  <label>Claim Count (Auto-calculated)</label>
                  <input type="number" name="claimCount" value={formData.claimCount || 0} readOnly style={{ backgroundColor: '#f5f5f5' }} />
                </div>
                <div className="form-group">
                  <label>Status</label>
                  <select name="status" value={formData.status || ''} onChange={handleChange} required>
                    <option value="Processing">Processing</option>
                    <option value="Paid">Paid</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Paid Date</label>
                  <input type="date" name="paidDate" value={formData.paidDate || ''} onChange={handleChange} />
                </div>
              </div>
              
              <div className="claims-selection" style={{ marginTop: '1.5rem', borderTop: '1px solid #eee', paddingTop: '1rem' }}>
                <h3 style={{ marginBottom: '1rem', fontSize: '1rem' }}>Select Claims for this Bill</h3>
                {availableClaims.length === 0 ? (
                  <p style={{ color: '#888', fontSize: '0.9rem' }}>No approved unbilled claims available.</p>
                ) : (
                  <div style={{ maxHeight: '200px', overflowY: 'auto', border: '1px solid #eee', borderRadius: '4px' }}>
                    <table className="admin-table" style={{ fontSize: '0.85rem' }}>
                      <thead>
                        <tr>
                          <th style={{ width: '40px', textAlign: 'center' }}>Select</th>
                          <th>Claim ID</th>
                          <th>Patient</th>
                          <th>Date</th>
                          <th>Amount</th>
                        </tr>
                      </thead>
                      <tbody>
                        {availableClaims.map(c => (
                          <tr key={c.claimId}>
                            <td style={{ textAlign: 'center' }}>
                              <input 
                                type="checkbox" 
                                checked={selectedClaimIds.includes(c.claimId)}
                                onChange={(e) => handleClaimSelection(c.claimId, c.amount, e.target.checked)}
                                style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                              />
                            </td>
                            <td>{c.claimId}</td>
                            <td>{c.patientName}</td>
                            <td>{c.date}</td>
                            <td>฿{c.amount?.toLocaleString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div className="modal-actions" style={{ marginTop: '2rem' }}>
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

export default AdminBills;
