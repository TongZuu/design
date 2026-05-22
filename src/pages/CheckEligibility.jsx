import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, UserCircle, Shield, AlertCircle, FilePlus } from 'lucide-react';
import './CheckEligibility.css';

const CheckEligibility = () => {
  const navigate = useNavigate();
  const [searchType, setSearchType] = useState('idNo');
  const [searchValue, setSearchValue] = useState('');
  const [searchResult, setSearchResult] = useState(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    setHasSearched(true);
    setIsLoading(true);
    
    try {
      const response = await fetch(`/api/eligibility/search?type=${searchType}&value=${encodeURIComponent(searchValue)}`);
      if (response.ok) {
        const data = await response.json();
        setSearchResult(data);
      } else {
        setSearchResult(null);
      }
    } catch (error) {
      console.error("Error fetching eligibility:", error);
      setSearchResult(null);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <h1 className="mb-6">Check Eligibility</h1>
      
      {/* Search Card */}
      <div className="card mb-6">
        <form onSubmit={handleSearch} className="search-form">
          <div className="input-group">
            <label>Search By</label>
            <select 
              className="input-control"
              value={searchType}
              onChange={(e) => setSearchType(e.target.value)}
            >
              <option value="idNo">ID Number / Passport</option>
              <option value="policyNo">Policy Number</option>
              <option value="name">First Name / Last Name</option>
            </select>
          </div>
          
          <div className="input-group flex-1">
            <label>Search Value</label>
            <div className="search-input-wrapper">
              <input 
                type="text" 
                className="input-control w-full"
                placeholder={`Enter ${searchType === 'idNo' ? 'ID Number' : searchType === 'policyNo' ? 'Policy Number' : 'Name'}`}
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                required
              />
              <Search className="search-icon" size={20} />
            </div>
          </div>
          
          <div className="search-btn-wrapper">
            <button type="submit" className="btn btn-primary" disabled={isLoading}>
              <Search size={18} />
              {isLoading ? 'Searching...' : 'Check Benefit'}
            </button>
          </div>
        </form>
      </div>

      {/* Results Section */}
      {hasSearched && !isLoading && (
        <div className="animate-fade-in">
          {searchResult ? (
            <div className="results-grid">
              {/* Patient Profile */}
              <div className="card profile-card">
                <div className="profile-header">
                  <UserCircle size={64} className="text-primary" />
                  <div>
                    <h2 className="text-xl font-bold">{searchResult.firstName} {searchResult.lastName}</h2>
                    <span className="badge badge-success mt-2">{searchResult.status}</span>
                  </div>
                </div>
                
                <div className="profile-details mt-6">
                  <div className="detail-row">
                    <span className="text-gray">ID No.</span>
                    <span className="font-medium">{searchResult.idNo}</span>
                  </div>
                  <div className="detail-row">
                    <span className="text-gray">Policy No.</span>
                    <span className="font-medium">{searchResult.policyNo}</span>
                  </div>
                  <div className="detail-row">
                    <span className="text-gray">DOB</span>
                    <span className="font-medium">{searchResult.dob}</span>
                  </div>
                  <div className="detail-row">
                    <span className="text-gray">Gender</span>
                    <span className="font-medium">{searchResult.gender}</span>
                  </div>
                </div>
              </div>

              <div className="benefits-section">
                {/* Benefits */}
                <div className="card mb-6">
                  <h3 className="flex items-center gap-2 mb-4">
                    <Shield className="text-primary" size={20} />
                    Current Benefit Balances
                  </h3>
                  
                  <div className="benefits-grid">
                    <div className="benefit-box">
                      <div className="benefit-header">
                        <h4>IPD - Room & Board</h4>
                        <span className="text-gray text-sm">Limit: ฿{searchResult.benefits.ipd.roomBoardLimit.toLocaleString()}</span>
                      </div>
                      <div className="progress-bar">
                        <div 
                          className="progress-fill bg-success" 
                          style={{ width: `${searchResult.benefits.ipd.roomBoardLimit > 0 ? Math.min(100, (searchResult.benefits.ipd.roomBoardUsed / searchResult.benefits.ipd.roomBoardLimit) * 100) : 0}%` }}
                        ></div>
                      </div>
                      <div className="flex justify-between text-sm mt-2">
                        <span>Used: ฿{searchResult.benefits.ipd.roomBoardUsed.toLocaleString()}</span>
                        <span className="font-bold text-success">
                          Available: ฿{Math.max(0, searchResult.benefits.ipd.roomBoardLimit - searchResult.benefits.ipd.roomBoardUsed).toLocaleString()}
                          {searchResult.benefits.ipd.roomBoardUsed > searchResult.benefits.ipd.roomBoardLimit && (
                            <span className="text-danger ml-2">(Excess: ฿{(searchResult.benefits.ipd.roomBoardUsed - searchResult.benefits.ipd.roomBoardLimit).toLocaleString()})</span>
                          )}
                        </span>
                      </div>
                    </div>

                    <div className="benefit-box">
                      <div className="benefit-header">
                        <h4>OPD - Annual Limit</h4>
                        <span className="text-gray text-sm">Limit: ฿{searchResult.benefits.opd.annualLimit.toLocaleString()}</span>
                      </div>
                      <div className="progress-bar">
                        <div 
                          className="progress-fill bg-warning" 
                          style={{ width: `${searchResult.benefits.opd.annualLimit > 0 ? Math.min(100, (searchResult.benefits.opd.used / searchResult.benefits.opd.annualLimit) * 100) : 0}%` }}
                        ></div>
                      </div>
                      <div className="flex justify-between text-sm mt-2">
                        <span>Used: ฿{searchResult.benefits.opd.used.toLocaleString()}</span>
                        <span className="font-bold text-success">
                          Balance: ฿{Math.max(0, searchResult.benefits.opd.annualLimit - searchResult.benefits.opd.used).toLocaleString()}
                          {searchResult.benefits.opd.used > searchResult.benefits.opd.annualLimit && (
                            <span className="text-danger ml-2">(Excess: ฿{(searchResult.benefits.opd.used - searchResult.benefits.opd.annualLimit).toLocaleString()})</span>
                          )}
                        </span>
                      </div>
                      <p className="text-xs text-gray mt-2">*Per Visit Limit: ฿{searchResult.benefits.opd.perVisitLimit.toLocaleString()}</p>
                    </div>
                  </div>

                  {(Math.max(0, searchResult.benefits.ipd.roomBoardLimit - searchResult.benefits.ipd.roomBoardUsed) > 0 || Math.max(0, searchResult.benefits.opd.annualLimit - searchResult.benefits.opd.used) > 0) && (
                    <div style={{ marginTop: '1.5rem', textAlign: 'right', display: 'flex', justifyContent: 'flex-end' }}>
                      <button 
                        className="btn btn-primary"
                        onClick={() => navigate('/claim/submit', { state: { idNo: searchResult.idNo } })}
                      >
                        <FilePlus size={18} style={{ marginRight: '8px' }} />
                        Submit Claim
                      </button>
                    </div>
                  )}
                </div>

                {/* Recent Claim History */}
                {searchResult.pendingTransactions && searchResult.pendingTransactions.length > 0 && (
                  <div className="card">
                    <h3 className="flex items-center gap-2 mb-4">
                      <FilePlus className="text-primary" size={20} />
                      Recent Claims History (Last 5)
                    </h3>
                    <div className="table-container">
                      <table>
                        <thead>
                          <tr>
                            <th>Date</th>
                            <th>Type</th>
                            <th>Hospital</th>
                            <th>Amount</th>
                            <th>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {searchResult.pendingTransactions.map(txn => (
                            <tr key={txn.id}>
                              <td>{txn.date}</td>
                              <td>{txn.type}</td>
                              <td>{txn.hospital}</td>
                              <td>฿{txn.amount.toLocaleString()}</td>
                              <td>
                                <span className={`badge ${
                                  txn.status === 'Approved' || txn.status === 'Paid' ? 'badge-success' : 
                                  txn.status === 'Pending' || txn.status === 'Processing' ? 'badge-warning' : 'badge-danger'
                                }`}>
                                  {txn.status}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="card text-center p-12">
              <AlertCircle size={48} className="text-gray mx-auto mb-4 opacity-50" />
              <h3>No Insured Found</h3>
              <p className="text-gray mt-2">Could not find any member matching the provided information in the database.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CheckEligibility;
