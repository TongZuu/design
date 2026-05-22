import React from 'react';
import { Bell, User } from 'lucide-react';
import './Layout.css';

const Header = () => {
  return (
    <header className="header">
      <div className="header-search">
        {/* Can add global search here if needed */}
      </div>
      
      <div className="header-actions">
        <button className="icon-btn">
          <Bell size={20} />
          <span className="badge-dot"></span>
        </button>
        
        <div className="user-profile">
          <div className="avatar">
            <User size={20} />
          </div>
          <div className="user-info">
            <span className="user-name">Bangkok Hospital</span>
            <span className="user-role">Provider ID: PRV-001</span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
