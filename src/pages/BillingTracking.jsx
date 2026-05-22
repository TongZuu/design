import React, { useState, useEffect } from 'react';
import { Receipt, Search, Download, Plus, Eye, X } from 'lucide-react';
import './BillingTracking.css';

const BillingTracking = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [bills, setBills] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');

  // View Bill Modal State
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedBill, setSelectedBill] = useState(null);
  const [billClaims, setBillClaims] = useState([]);
  const [loadingClaims, setLoadingClaims] = useState(false);

  // Create Bill Modal State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [availableClaims, setAvailableClaims] = useState([]);
  const [selectedClaimIds, setSelectedClaimIds] = useState([]);
  const [billForm, setBillForm] = useState({});

  const fetchBills = () => {
    fetch('/api/bills')
      .then(res => res.json())
      .then(data => setBills(data))
      .catch(err => console.error('Error fetching bills:', err));
  };

  useEffect(() => {
    fetchBills();
  }, []);

  const filteredBills = bills.filter(bill => {
    const matchesSearch = bill.billNo.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || bill.status.toLowerCase() === statusFilter.toLowerCase();
    return matchesSearch && matchesStatus;
  });

  // Open View Modal
  const handleViewBill = async (bill) => {
    setSelectedBill(bill);
    setBillClaims([]);
    setIsViewModalOpen(true);
    setLoadingClaims(true);
    try {
      const res = await fetch(`/api/admin/bills/${bill.billNo}/claims`);
      const data = await res.json();
      setBillClaims(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingClaims(false);
    }
  };

  // Open Create Modal
  const handleOpenCreateBill = async () => {
    setBillForm({
      billNo: `INV-HOSP-${Date.now().toString().slice(-4)}`,
      submitDate: new Date().toISOString().split('T')[0],
      totalAmount: 0,
      claimCount: 0,
      status: 'Processing',
      paidDate: ''
    });
    setSelectedClaimIds([]);
    setIsCreateModalOpen(true);
    try {
      const res = await fetch('/api/admin/claims/unbilled');
      const claims = await res.json();
      setAvailableClaims(claims);
    } catch (e) {
      console.error(e);
    }
  };

  const handleClaimSelection = (claimId, isSelected) => {
    let newSelected = [...selectedClaimIds];
    if (isSelected) {
      newSelected.push(claimId);
    } else {
      newSelected = newSelected.filter(id => id !== claimId);
    }
    setSelectedClaimIds(newSelected);

    const selectedData = availableClaims.filter(c => newSelected.includes(c.claimId));
    const total = selectedData.reduce((sum, c) => sum + (c.amount || 0), 0);
    setBillForm(prev => ({
      ...prev,
      totalAmount: total,
      claimCount: newSelected.length
    }));
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    if (selectedClaimIds.length === 0) {
      alert('Please select at least one claim to create a bill.');
      return;
    }
    const payload = { ...billForm, claimIds: selectedClaimIds };
    if (!payload.paidDate) payload.paidDate = null;
    try {
      await fetch('/api/admin/bills', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      setIsCreateModalOpen(false);
      fetchBills();
    } catch (err) {
      console.error(err);
    }
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setBillForm(prev => ({ ...prev, [name]: value }));
  };

  // Generate Printable PDF
  const handlePrintPDF = async (bill) => {
    try {
      const res = await fetch(`/api/admin/bills/${bill.billNo}/claims`);
      const claims = await res.json();
      
      const printWindow = window.open('', '_blank');
      
      const claimsHtml = claims.map(c => `
        <tr style="border-bottom: 1px solid #ddd;">
          <td style="padding: 10px 8px;">${c.claimId}</td>
          <td style="padding: 10px 8px;">${c.patientName}</td>
          <td style="padding: 10px 8px;">${c.type}</td>
          <td style="padding: 10px 8px;">${c.date}</td>
          <td style="padding: 10px 8px; text-align: right;">฿${c.amount?.toLocaleString() || 0}</td>
        </tr>
      `).join('');

      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
          <head>
            <title>Invoice - ${bill.billNo}</title>
            <style>
              body { font-family: 'Segoe UI', system-ui, sans-serif; padding: 40px; color: #333; max-width: 800px; margin: auto; }
              .header { border-bottom: 2px solid #1a73e8; padding-bottom: 20px; margin-bottom: 30px; display: flex; justify-content: space-between; alignItems: center; }
              .invoice-title { font-size: 28px; font-weight: bold; color: #1a73e8; margin: 0; }
              .hosp-name { font-size: 16px; color: #666; margin-top: 5px; }
              .info-grid { display: flex; justify-content: space-between; margin-bottom: 40px; background: #f8f9fa; padding: 20px; border-radius: 8px; }
              .info-grid p { margin: 5px 0; }
              table { width: 100%; border-collapse: collapse; margin-top: 20px; }
              th { background: #f8f9fa; padding: 12px 8px; text-align: left; border-bottom: 2px solid #ddd; color: #555; }
              .total-section { margin-top: 40px; text-align: right; font-size: 20px; padding-top: 20px; border-top: 2px solid #eee; }
              .status-badge { display: inline-block; padding: 4px 12px; border-radius: 20px; font-size: 14px; font-weight: bold; 
                              background: ${bill.status === 'Paid' ? '#d4edda' : bill.status === 'Processing' ? '#fff3cd' : '#f8d7da'}; 
                              color: ${bill.status === 'Paid' ? '#155724' : bill.status === 'Processing' ? '#856404' : '#721c24'}; }
            </style>
          </head>
          <body>
            <div class="header">
              <div>
                <h1 class="invoice-title">HOSPITAL INVOICE</h1>
                <div class="hosp-name">Partner Hospital Co., Ltd.</div>
              </div>
              <div style="text-align: right;">
                <p style="margin: 0; font-size: 18px; font-weight: bold; color: #555;">${bill.billNo}</p>
                <div class="status-badge" style="margin-top: 10px;">${bill.status}</div>
              </div>
            </div>
            
            <div class="info-grid">
              <div>
                <p><strong>Bill To:</strong> Insurance Provider</p>
                <p><strong>Submit Date:</strong> ${bill.submitDate}</p>
              </div>
              <div style="text-align: right;">
                <p><strong>Total Claims:</strong> ${bill.claimCount}</p>
                <p><strong>Paid Date:</strong> ${bill.paidDate || '-'}</p>
              </div>
            </div>

            <table>
              <thead>
                <tr>
                  <th>Claim ID</th>
                  <th>Patient Name</th>
                  <th>Type</th>
                  <th>Date</th>
                  <th style="text-align: right;">Amount</th>
                </tr>
              </thead>
              <tbody>
                ${claimsHtml || '<tr><td colspan="5" style="text-align:center; padding: 20px; color:#888;">No claims found</td></tr>'}
              </tbody>
            </table>

            <div class="total-section">
              <p><strong>Total Amount:</strong> <span style="color: #1a73e8; font-size: 24px;">฿${bill.totalAmount.toLocaleString()}</span></p>
            </div>
            
            <script>
              window.onload = () => { setTimeout(() => { window.print(); }, 500); }
            </script>
          </body>
        </html>
      `);
      printWindow.document.close();
    } catch (err) {
      console.error("Error generating PDF:", err);
      alert("Failed to generate PDF");
    }
  };

  return (
    <div className="animate-fade-in max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="flex items-center gap-2">
          <Receipt className="text-primary" size={28} />
          Hospital Billing
        </h1>
        <button className="btn btn-primary" onClick={handleOpenCreateBill}>
          <Plus size={18} />
          Create New Bill
        </button>
      </div>

      <div className="card mb-6 p-4">
        <div className="flex items-center justify-between">
          <div className="search-input-wrapper w-1/3">
            <input 
              type="text" 
              className="input-control w-full" 
              placeholder="Search Invoice No..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <Search className="search-icon" size={18} />
          </div>
          
          <div className="flex gap-4">
            <select 
              className="input-control" 
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Status</option>
              <option value="paid">Paid</option>
              <option value="processing">Processing</option>
              <option value="rejected">Rejected</option>
            </select>
            <input type="month" className="input-control" />
          </div>
        </div>
      </div>

      <div className="card">
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Invoice No.</th>
                <th>Submit Date</th>
                <th>No. of Claims</th>
                <th>Total Amount (฿)</th>
                <th>Status</th>
                <th>Paid Date</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredBills.map((bill, index) => (
                <tr key={index}>
                  <td className="font-semibold text-primary">{bill.billNo}</td>
                  <td>{bill.submitDate}</td>
                  <td>{bill.claimCount}</td>
                  <td className="font-medium">฿ {bill.totalAmount.toLocaleString()}</td>
                  <td>
                    <span className={`badge ${
                      bill.status === 'Paid' ? 'badge-success' : 
                      bill.status === 'Processing' ? 'badge-warning' : 'badge-danger'
                    }`}>
                      {bill.status}
                    </span>
                  </td>
                  <td>{bill.paidDate || '-'}</td>
                  <td>
                    <div className="flex gap-2">
                      <button 
                        className="btn btn-outline py-1 px-2 text-sm flex gap-1 items-center"
                        onClick={() => handleViewBill(bill)}
                      >
                        <Eye size={14} /> View
                      </button>
                      <button 
                        className="btn btn-outline py-1 px-2 text-sm flex gap-1 items-center"
                        onClick={() => handlePrintPDF(bill)}
                      >
                        <Download size={14} /> PDF
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* VIEW BILL MODAL */}
      {isViewModalOpen && selectedBill && (
        <div className="modal-overlay" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ background: 'white', borderRadius: '12px', width: '90%', maxWidth: '800px', maxHeight: '85vh', display: 'flex', flexDirection: 'column' }}>
            <div style={{ padding: '1.5rem', borderBottom: '1px solid #eee', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h2 style={{ margin: 0, fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  Bill Details: <span className="text-primary">{selectedBill.billNo}</span>
                </h2>
                <div style={{ fontSize: '0.875rem', color: '#666', marginTop: '0.5rem' }}>
                  Status: <span className={`badge ${selectedBill.status === 'Paid' ? 'badge-success' : selectedBill.status === 'Processing' ? 'badge-warning' : 'badge-danger'}`}>{selectedBill.status}</span>
                  <span style={{ marginLeft: '1rem' }}>Total: ฿{selectedBill.totalAmount.toLocaleString()}</span>
                </div>
              </div>
              <button onClick={() => setIsViewModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={24} className="text-gray" />
              </button>
            </div>
            
            <div style={{ padding: '1.5rem', overflowY: 'auto' }}>
              <h3 style={{ fontSize: '1rem', marginBottom: '1rem', color: '#444' }}>Claims Included ({selectedBill.claimCount})</h3>
              
              {loadingClaims ? (
                <div style={{ textAlign: 'center', padding: '2rem', color: '#666' }}>Loading claims...</div>
              ) : billClaims.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '2rem', color: '#666' }}>No claims found for this bill.</div>
              ) : (
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid #eee', textAlign: 'left' }}>
                      <th style={{ padding: '0.75rem' }}>Claim ID</th>
                      <th style={{ padding: '0.75rem' }}>Patient Name</th>
                      <th style={{ padding: '0.75rem' }}>Type</th>
                      <th style={{ padding: '0.75rem' }}>Date</th>
                      <th style={{ padding: '0.75rem', textAlign: 'right' }}>Amount</th>
                      <th style={{ padding: '0.75rem' }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {billClaims.map(c => (
                      <tr key={c.claimId} style={{ borderBottom: '1px solid #eee' }}>
                        <td style={{ padding: '0.75rem', fontWeight: 500 }}>{c.claimId}</td>
                        <td style={{ padding: '0.75rem' }}>{c.patientName}</td>
                        <td style={{ padding: '0.75rem' }}>{c.type}</td>
                        <td style={{ padding: '0.75rem' }}>{c.date}</td>
                        <td style={{ padding: '0.75rem', textAlign: 'right' }}>฿{c.amount?.toLocaleString()}</td>
                        <td style={{ padding: '0.75rem' }}>
                          <span className={`badge ${c.status === 'Paid' ? 'badge-success' : c.status === 'Approved' ? 'badge-success' : 'badge-warning'}`}>
                            {c.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
            <div style={{ padding: '1.5rem', borderTop: '1px solid #eee', display: 'flex', justifyContent: 'flex-end' }}>
              <button className="btn btn-primary" onClick={() => setIsViewModalOpen(false)}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* CREATE BILL MODAL */}
      {isCreateModalOpen && (
        <div className="modal-overlay" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ background: 'white', borderRadius: '12px', width: '90%', maxWidth: '800px', maxHeight: '85vh', display: 'flex', flexDirection: 'column' }}>
            <div style={{ padding: '1.5rem', borderBottom: '1px solid #eee', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ margin: 0, fontSize: '1.25rem' }}>Create New Bill</h2>
              <button onClick={() => setIsCreateModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={24} className="text-gray" />
              </button>
            </div>
            
            <div style={{ padding: '1.5rem', overflowY: 'auto' }}>
              <form id="createBillForm" onSubmit={handleCreateSubmit}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                  <div className="input-group">
                    <label>Bill No</label>
                    <input type="text" className="input-control" name="billNo" value={billForm.billNo || ''} onChange={handleFormChange} required />
                  </div>
                  <div className="input-group">
                    <label>Submit Date</label>
                    <input type="date" className="input-control" name="submitDate" value={billForm.submitDate || ''} onChange={handleFormChange} required />
                  </div>
                  <div className="input-group">
                    <label>Total Amount (Auto)</label>
                    <input type="number" className="input-control" value={billForm.totalAmount || 0} readOnly style={{ background: '#f5f5f5' }} />
                  </div>
                  <div className="input-group">
                    <label>Claim Count (Auto)</label>
                    <input type="number" className="input-control" value={billForm.claimCount || 0} readOnly style={{ background: '#f5f5f5' }} />
                  </div>
                </div>

                <h3 style={{ fontSize: '1rem', marginBottom: '1rem', color: '#444' }}>Select Approved Claims</h3>
                {availableClaims.length === 0 ? (
                  <div style={{ padding: '1rem', background: '#f8f9fa', borderRadius: '8px', color: '#666' }}>
                    No approved unbilled claims available.
                  </div>
                ) : (
                  <div style={{ border: '1px solid #eee', borderRadius: '8px', overflow: 'hidden' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                      <thead style={{ background: '#f8f9fa' }}>
                        <tr style={{ borderBottom: '1px solid #eee', textAlign: 'left' }}>
                          <th style={{ padding: '0.75rem', width: '40px', textAlign: 'center' }}>✓</th>
                          <th style={{ padding: '0.75rem' }}>Claim ID</th>
                          <th style={{ padding: '0.75rem' }}>Patient</th>
                          <th style={{ padding: '0.75rem' }}>Date</th>
                          <th style={{ padding: '0.75rem', textAlign: 'right' }}>Amount</th>
                        </tr>
                      </thead>
                      <tbody>
                        {availableClaims.map(c => (
                          <tr key={c.claimId} style={{ borderBottom: '1px solid #eee' }}>
                            <td style={{ padding: '0.75rem', textAlign: 'center' }}>
                              <input 
                                type="checkbox"
                                checked={selectedClaimIds.includes(c.claimId)}
                                onChange={(e) => handleClaimSelection(c.claimId, e.target.checked)}
                                style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                              />
                            </td>
                            <td style={{ padding: '0.75rem', fontWeight: 500 }}>{c.claimId}</td>
                            <td style={{ padding: '0.75rem' }}>{c.patientName}</td>
                            <td style={{ padding: '0.75rem' }}>{c.date}</td>
                            <td style={{ padding: '0.75rem', textAlign: 'right' }}>฿{c.amount?.toLocaleString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </form>
            </div>
            
            <div style={{ padding: '1.5rem', borderTop: '1px solid #eee', display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
              <button type="button" className="btn btn-outline" onClick={() => setIsCreateModalOpen(false)}>Cancel</button>
              <button type="submit" form="createBillForm" className="btn btn-primary" disabled={selectedClaimIds.length === 0}>
                Create Bill
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BillingTracking;
