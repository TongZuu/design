import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { FilePlus, Upload, DollarSign, Activity } from 'lucide-react';
import './ClaimSubmission.css';

const ClaimSubmission = () => {
  const location = useLocation();
  const [formData, setFormData] = useState({
    idNo: location.state?.idNo || '',
    claimType: 'OPD',
    diagnosisCode: '',
    medicalExpense: '',
    healthIndicator: 'Normal',
    notes: ''
  });

  const [isSubmitted, setIsSubmitted] = useState(false);
  const [claimId, setClaimId] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const response = await fetch('/api/claims', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });
      
      const data = await response.json();
      
      if (response.ok) {
        setClaimId(data.claimId);
        setIsSubmitted(true);
        setTimeout(() => {
          setIsSubmitted(false);
          setFormData({
            idNo: '',
            claimType: 'OPD',
            diagnosisCode: '',
            medicalExpense: '',
            healthIndicator: 'Normal',
            notes: ''
          });
        }, 4000);
      } else {
        alert(data.error || 'Failed to submit claim');
      }
    } catch (error) {
      console.error('Error submitting claim:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="animate-fade-in max-w-4xl mx-auto">
      <h1 className="mb-6 flex items-center gap-2">
        <FilePlus className="text-primary" size={28} />
        Submit Claim
      </h1>

      <div className="card">
        {isSubmitted ? (
          <div className="success-message">
            <div className="success-icon-large">✓</div>
            <h2>Claim Submitted Successfully</h2>
            <p className="text-gray mt-2">The claim has been saved to the database. Claim ID: {claimId}</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="claim-form">
            <h3 className="section-title">Patient Information</h3>
            <div className="form-grid">
              <div className="input-group">
                <label>Patient ID / Passport No.</label>
                <input 
                  type="text" 
                  name="idNo"
                  className="input-control" 
                  placeholder="Enter ID No. (e.g. 1100223344556)"
                  value={formData.idNo}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="input-group">
                <label>Claim Type</label>
                <select 
                  name="claimType"
                  className="input-control"
                  value={formData.claimType}
                  onChange={handleChange}
                >
                  <option value="OPD">OPD (Outpatient)</option>
                  <option value="IPD">IPD (Inpatient)</option>
                  <option value="DENTAL">Dental</option>
                </select>
              </div>
            </div>

            <h3 className="section-title mt-6">Medical Details</h3>
            <div className="form-grid">
              <div className="input-group">
                <label>ICD-10 Code (Diagnosis)</label>
                <div className="relative">
                  <input 
                    type="text" 
                    name="diagnosisCode"
                    className="input-control w-full pl-10" 
                    placeholder="e.g. J01.90"
                    value={formData.diagnosisCode}
                    onChange={handleChange}
                    required
                  />
                  <Activity size={18} className="input-icon text-gray" />
                </div>
              </div>
              
              <div className="input-group">
                <label>Total Medical Expense (฿)</label>
                <div className="relative">
                  <input 
                    type="number" 
                    name="medicalExpense"
                    className="input-control w-full pl-10" 
                    placeholder="0.00"
                    value={formData.medicalExpense}
                    onChange={handleChange}
                    required
                  />
                  <DollarSign size={18} className="input-icon text-gray" />
                </div>
              </div>
            </div>

            <div className="input-group mt-4">
              <label>Health Indicator / Severity</label>
              <div className="indicator-options">
                {['Normal', 'Moderate', 'Severe', 'Critical'].map(level => (
                  <label key={level} className={`indicator-box ${formData.healthIndicator === level ? 'active' : ''}`}>
                    <input 
                      type="radio" 
                      name="healthIndicator" 
                      value={level}
                      checked={formData.healthIndicator === level}
                      onChange={handleChange}
                      className="hidden"
                    />
                    {level}
                  </label>
                ))}
              </div>
            </div>

            <div className="input-group mt-4">
              <label>Additional Notes</label>
              <textarea 
                name="notes"
                className="input-control textarea" 
                rows="3"
                placeholder="Any special remarks..."
                value={formData.notes}
                onChange={handleChange}
              ></textarea>
            </div>

            <div className="form-actions mt-8">
              <button type="button" className="btn btn-outline" onClick={() => setFormData({...formData, idNo: ''})}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                {isSubmitting ? 'Submitting...' : 'Submit Claim'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default ClaimSubmission;
