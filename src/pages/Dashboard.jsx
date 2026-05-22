import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Activity, Clock, FileText, CheckCircle } from 'lucide-react';
import './Dashboard.css';

const Dashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({ pendingClaims: 0, processingBills: 0, paidBillsAmount: 0, activeMembers: 0 });
  const [recentClaims, setRecentClaims] = useState([]);
  const [recentBills, setRecentBills] = useState([]);

  useEffect(() => {
    // Fetch stats
    fetch('/api/dashboard/stats')
      .then(res => res.json())
      .then(data => setStats(data))
      .catch(err => console.error("Error fetching stats:", err));

    // Fetch claims
    fetch('/api/claims')
      .then(res => res.json())
      .then(data => setRecentClaims(data.slice(0, 5))) // Top 5
      .catch(err => console.error("Error fetching claims:", err));

    // Fetch bills
    fetch('/api/bills')
      .then(res => res.json())
      .then(data => setRecentBills(data.slice(0, 3))) // Top 3
      .catch(err => console.error("Error fetching bills:", err));
  }, []);

  return (
    <div className="dashboard-container animate-fade-in">
      <h1 className="mb-6">Dashboard</h1>
      
      {/* Summary Widgets */}
      <div className="widgets-grid mb-6">
        <div className="card widget-card primary-gradient">
          <div className="widget-icon">
            <Clock size={24} color="white" />
          </div>
          <div className="widget-info">
            <span className="widget-value text-white">{stats.pendingClaims}</span>
            <span className="widget-label text-white opacity-80">Pending Claims</span>
          </div>
        </div>
        
        <div className="card widget-card">
          <div className="widget-icon primary-bg">
            <Activity size={24} className="text-primary" />
          </div>
          <div className="widget-info">
            <span className="widget-value text-primary">{stats.activeMembers}</span>
            <span className="widget-label text-gray">Active Members</span>
          </div>
        </div>
        
        <div className="card widget-card">
          <div className="widget-icon success-bg">
            <CheckCircle size={24} className="text-success" />
          </div>
          <div className="widget-info">
            <span className="widget-value text-success">฿ {stats.paidBillsAmount.toLocaleString()}</span>
            <span className="widget-label text-gray">Paid Bills (Total)</span>
          </div>
        </div>
        
        <div className="card widget-card">
          <div className="widget-icon warning-bg">
            <FileText size={24} className="text-warning" />
          </div>
          <div className="widget-info">
            <span className="widget-value text-warning">{stats.processingBills}</span>
            <span className="widget-label text-gray">Bills Processing</span>
          </div>
        </div>
      </div>

      <div className="dashboard-content-grid">
        {/* Recent Claims List */}
        <div className="card">
          <h3 className="mb-4">Recent Claims</h3>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Claim ID</th>
                  <th>Patient Name</th>
                  <th>Type</th>
                  <th>Date</th>
                  <th>Amount (฿)</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentClaims.map((claim) => (
                  <tr 
                    key={claim.claimId} 
                    onClick={() => navigate('/admin/claims')}
                    style={{ cursor: 'pointer' }}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    <td className="font-medium">{claim.claimId}</td>
                    <td>{claim.patientName}</td>
                    <td>{claim.type}</td>
                    <td>{claim.date}</td>
                    <td>{claim.amount.toLocaleString()}</td>
                    <td>
                      <span className={`badge ${
                        claim.status === 'Approved' ? 'badge-success' : 
                        claim.status === 'Pending' ? 'badge-warning' : 'badge-danger'
                      }`}>
                        {claim.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Bills Status */}
        <div className="card">
          <h3 className="mb-4">Hospital Billing Status</h3>
          <div className="timeline">
            {recentBills.map((bill, index) => (
              <div 
                className="timeline-item hover:bg-gray-50 p-2 rounded-lg transition-colors cursor-pointer" 
                key={index}
                onClick={() => navigate('/billing')}
                style={{ marginLeft: '-0.5rem' }}
              >
                <div className={`timeline-dot ${bill.status === 'Paid' ? 'bg-success' : 'bg-warning'}`}></div>
                <div className="timeline-content">
                  <div className="timeline-header">
                    <span className="font-semibold">{bill.billNo}</span>
                    <span className={`badge ${bill.status === 'Paid' ? 'badge-success' : 'badge-warning'}`}>
                      {bill.status}
                    </span>
                  </div>
                  <p className="text-sm text-gray mt-1">Submitted on {bill.submitDate} • {bill.claimCount} Claims</p>
                  <p className="font-medium mt-1">Total: ฿ {bill.totalAmount.toLocaleString()}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
