import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, FileSearch, FilePlus, FileText, Receipt, LogOut, Database, Users, ListTree, Activity, CreditCard, BookOpen } from 'lucide-react';
import './Layout.css';

const Sidebar = () => {
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        {/* Placeholder for FWD-like logo */}
        <div className="logo-placeholder">
          <span className="logo-text">MEDPRO</span>
          <span className="logo-dot">.</span>
        </div>
      </div>
      
      <nav className="sidebar-nav">
        <NavLink to="/dashboard" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
          <LayoutDashboard size={20} />
          <span>Dashboard</span>
        </NavLink>
        <NavLink to="/eligibility" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
          <FileSearch size={20} />
          <span>Check Eligibility</span>
        </NavLink>
        <NavLink to="/claim/submit" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
          <FilePlus size={20} />
          <span>Submit Claim</span>
        </NavLink>
        <NavLink to="/claim/inquiry" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
          <FileText size={20} />
          <span>Claim Inquiry</span>
        </NavLink>
        <NavLink to="/billing" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
          <Receipt size={20} />
          <span>Hospital Billing</span>
        </NavLink>
        <NavLink to="/user-guide" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
          <BookOpen size={20} />
          <span>User Guide</span>
        </NavLink>

        <div className="sidebar-divider" style={{ margin: '1rem 0', borderTop: '1px solid #eee' }}></div>
        <div style={{ padding: '0 1.5rem', fontSize: '0.8rem', color: '#888', fontWeight: 'bold', marginBottom: '0.5rem', textTransform: 'uppercase' }}>Admin Panel</div>
        
        <NavLink to="/admin/members" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
          <Users size={20} />
          <span>Members</span>
        </NavLink>
        <NavLink to="/admin/transactions" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
          <Activity size={20} />
          <span>Transactions</span>
        </NavLink>
        <NavLink to="/admin/claims" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
          <ListTree size={20} />
          <span>Claims</span>
        </NavLink>
        <NavLink to="/admin/bills" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
          <CreditCard size={20} />
          <span>Bills</span>
        </NavLink>
      </nav>

      <div className="sidebar-footer">
        <NavLink to="/login" className="nav-item text-danger">
          <LogOut size={20} />
          <span>Logout</span>
        </NavLink>
      </div>
    </aside>
  );
};

export default Sidebar;
