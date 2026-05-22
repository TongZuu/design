import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, X } from 'lucide-react';
import './AdminCRUD.css';

const AdminMembers = () => {
  const [data, setData] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({});
  const [editingId, setEditingId] = useState(null);

  const table = 'insured_members';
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
      idNo: '', firstName: '', lastName: '', policyNo: '', dob: '', gender: 'Male', status: 'Active',
      ipdRoomBoardLimit: 0, ipdRoomBoardUsed: 0, ipdSurgeryLimit: 0, ipdSurgeryUsed: 0,
      opdAnnualLimit: 0, opdUsed: 0, opdPerVisitLimit: 0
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
    // Auto convert to numbers where appropriate
    const isNum = ['ipdRoomBoardLimit', 'ipdRoomBoardUsed', 'ipdSurgeryLimit', 'ipdSurgeryUsed', 'opdAnnualLimit', 'opdUsed', 'opdPerVisitLimit'].includes(name);
    setFormData(prev => ({ ...prev, [name]: isNum ? Number(value) : value }));
  };

  return (
    <div className="admin-container">
      <div className="admin-header">
        <h1>Manage Members</h1>
        <button className="btn-primary" onClick={handleAddNew}>
          <Plus size={20} /> Add New Member
        </button>
      </div>

      <div className="admin-table-wrapper">
        <table className="admin-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>ID No</th>
              <th>Name</th>
              <th>Policy No</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {data.map(item => (
              <tr key={item.id}>
                <td>{item.id}</td>
                <td>{item.idNo}</td>
                <td>{item.firstName} {item.lastName}</td>
                <td>{item.policyNo}</td>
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
                <td colSpan="6" style={{ textAlign: 'center' }}>No members found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>{editingId ? 'Edit Member' : 'Add New Member'}</h2>
              <button className="btn-close" onClick={() => setIsModalOpen(false)}>
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label>ID No</label>
                  <input type="text" name="idNo" value={formData.idNo || ''} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label>First Name</label>
                  <input type="text" name="firstName" value={formData.firstName || ''} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label>Last Name</label>
                  <input type="text" name="lastName" value={formData.lastName || ''} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label>Policy No</label>
                  <input type="text" name="policyNo" value={formData.policyNo || ''} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label>Date of Birth</label>
                  <input type="date" name="dob" value={formData.dob || ''} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label>Gender</label>
                  <select name="gender" value={formData.gender || ''} onChange={handleChange} required>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Status</label>
                  <select name="status" value={formData.status || ''} onChange={handleChange} required>
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>IPD Room Limit</label>
                  <input type="number" name="ipdRoomBoardLimit" value={formData.ipdRoomBoardLimit || 0} onChange={handleChange} />
                </div>
                <div className="form-group">
                  <label>IPD Room Used</label>
                  <input type="number" name="ipdRoomBoardUsed" value={formData.ipdRoomBoardUsed || 0} onChange={handleChange} />
                </div>
                <div className="form-group">
                  <label>IPD Surgery Limit</label>
                  <input type="number" name="ipdSurgeryLimit" value={formData.ipdSurgeryLimit || 0} onChange={handleChange} />
                </div>
                <div className="form-group">
                  <label>IPD Surgery Used</label>
                  <input type="number" name="ipdSurgeryUsed" value={formData.ipdSurgeryUsed || 0} onChange={handleChange} />
                </div>
                <div className="form-group">
                  <label>OPD Annual Limit</label>
                  <input type="number" name="opdAnnualLimit" value={formData.opdAnnualLimit || 0} onChange={handleChange} />
                </div>
                <div className="form-group">
                  <label>OPD Used</label>
                  <input type="number" name="opdUsed" value={formData.opdUsed || 0} onChange={handleChange} />
                </div>
                <div className="form-group">
                  <label>OPD Per Visit Limit</label>
                  <input type="number" name="opdPerVisitLimit" value={formData.opdPerVisitLimit || 0} onChange={handleChange} />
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

export default AdminMembers;
