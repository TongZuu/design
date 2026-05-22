import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import './Login.css';

const Login = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    if (username && password) {
      setStep(2); // Move to OTP
    }
  };

  const handleOtpSubmit = (e) => {
    e.preventDefault();
    if (otp.join('').length === 6) {
      // Success, redirect to dashboard
      navigate('/dashboard');
    }
  };

  const handleOtpChange = (index, value) => {
    if (value.length <= 1 && !isNaN(value)) {
      const newOtp = [...otp];
      newOtp[index] = value;
      setOtp(newOtp);
      
      // Auto focus next input
      if (value !== '' && index < 5) {
        document.getElementById(`otp-${index + 1}`).focus();
      }
    }
  };

  return (
    <div className="login-container">
      <div className="login-card glass animate-fade-in">
        <div className="login-header">
          <div className="logo-placeholder">
            <span className="logo-text">MEDPRO</span>
            <span className="logo-dot">.</span>
          </div>
          <p className="login-subtitle">Medical Provider Portal</p>
        </div>

        {step === 1 ? (
          <form onSubmit={handleLoginSubmit} className="login-form">
            <div className="input-group">
              <label htmlFor="username">Provider ID</label>
              <input 
                type="text" 
                id="username" 
                className="input-control" 
                placeholder="Enter your Provider ID"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>
            
            <div className="input-group">
              <label htmlFor="password">Password</label>
              <input 
                type="password" 
                id="password" 
                className="input-control" 
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary btn-full mt-4">
              Sign In
            </button>
          </form>
        ) : (
          <form onSubmit={handleOtpSubmit} className="login-form animate-fade-in">
            <div className="otp-header">
              <ShieldCheck size={48} className="text-primary mb-4" />
              <h3>Two-Factor Authentication</h3>
              <p className="text-gray mt-2">Enter the 6-digit OTP sent to your registered mobile number ending in ****1234</p>
            </div>
            
            <div className="otp-input-group">
              {otp.map((digit, index) => (
                <input
                  key={index}
                  id={`otp-${index}`}
                  type="text"
                  maxLength="1"
                  className="otp-input"
                  value={digit}
                  onChange={(e) => handleOtpChange(index, e.target.value)}
                  onFocus={(e) => e.target.select()}
                  required
                />
              ))}
            </div>

            <button type="submit" className="btn btn-primary btn-full mt-6">
              Verify & Login
            </button>
            <button 
              type="button" 
              className="btn btn-outline btn-full mt-2"
              onClick={() => setStep(1)}
            >
              Back to Login
            </button>
          </form>
        )}
      </div>
      
      <div className="login-bg-shape"></div>
    </div>
  );
};

export default Login;
