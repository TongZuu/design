import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import AppLayout from './components/layout/AppLayout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import CheckEligibility from './pages/CheckEligibility';
import ClaimSubmission from './pages/ClaimSubmission';
import ClaimInquiry from './pages/ClaimInquiry';
import BillingTracking from './pages/BillingTracking';
import AdminMembers from './pages/AdminMembers';
import AdminTransactions from './pages/AdminTransactions';
import AdminClaims from './pages/AdminClaims';
import AdminBills from './pages/AdminBills';
import UserGuide from './pages/UserGuide';
import './index.css';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        
        {/* Protected Routes wrapped in AppLayout */}
        <Route element={<AppLayout />}>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/eligibility" element={<CheckEligibility />} />
          <Route path="/claim/submit" element={<ClaimSubmission />} />
          <Route path="/claim/inquiry" element={<ClaimInquiry />} />
          <Route path="/billing" element={<BillingTracking />} />
          <Route path="/user-guide" element={<UserGuide />} />
          
          {/* Admin Routes */}
          <Route path="/admin/members" element={<AdminMembers />} />
          <Route path="/admin/transactions" element={<AdminTransactions />} />
          <Route path="/admin/claims" element={<AdminClaims />} />
          <Route path="/admin/bills" element={<AdminBills />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
