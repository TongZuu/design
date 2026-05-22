import React, { useState, useEffect, useRef } from 'react';
import { Search, Upload, FileText, ChevronRight } from 'lucide-react';
import './ClaimInquiry.css';

const ClaimInquiry = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [claims, setClaims] = useState([]);
  const [selectedClaim, setSelectedClaim] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    fetchClaims();
  }, []);

  const fetchClaims = async () => {
    try {
      const res = await fetch('/api/claims');
      const data = await res.json();
      setClaims(data);
    } catch (err) {
      console.error("Error fetching claims:", err);
    }
  };

  const filteredClaims = claims.filter(claim => 
    claim.claimId.toLowerCase().includes(searchTerm.toLowerCase()) ||
    claim.patientName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file || !selectedClaim) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append('document', file);

    try {
      const res = await fetch(`/api/claims/${selectedClaim.claimId}/upload`, {
        method: 'POST',
        body: formData
      });
      
      const result = await res.json();
      if (res.ok) {
        // Refresh claims
        await fetchClaims();
        // Update selected claim state locally
        setSelectedClaim({ ...selectedClaim, documentsUploaded: 1, status: 'Processing' });
      } else {
        alert(result.error || 'Upload failed');
      }
    } catch (err) {
      console.error("Error uploading document:", err);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <h1 className="mb-6 flex items-center gap-2">
        <FileText className="text-primary" size={28} />
        Claim Inquiry & Upload
      </h1>

      <div className="inquiry-layout">
        {/* Claim List Section */}
        <div className="card list-section">
          <div className="search-box mb-4">
            <div className="relative">
              <input 
                type="text" 
                className="input-control w-full pl-10" 
                placeholder="Search by Claim ID or Name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <Search size={18} className="input-icon text-gray" />
            </div>
          </div>

          <div className="claim-list">
            {filteredClaims.map(claim => (
              <div 
                key={claim.claimId} 
                className={`claim-list-item ${selectedClaim?.claimId === claim.claimId ? 'active' : ''}`}
                onClick={() => setSelectedClaim(claim)}
              >
                <div className="claim-item-info">
                  <div className="font-semibold">{claim.claimId}</div>
                  <div className="text-sm text-gray">{claim.patientName}</div>
                  <div className="text-sm mt-1">{claim.date} • {claim.type}</div>
                </div>
                <div className="claim-item-status">
                  <span className={`badge ${
                    claim.status === 'Approved' ? 'badge-success' : 
                    claim.status === 'Pending' ? 'badge-warning' : 
                    claim.status === 'Processing' ? 'badge-warning' : 'badge-danger'
                  }`}>
                    {claim.status}
                  </span>
                  <ChevronRight size={18} className="text-gray mt-2" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Claim Details & Upload Section */}
        <div className="card details-section">
          {selectedClaim ? (
            <div className="animate-fade-in">
              <h2 className="mb-4">Claim Details</h2>
              <div className="details-grid mb-6">
                <div>
                  <span className="text-gray text-sm">Claim ID</span>
                  <div className="font-medium">{selectedClaim.claimId}</div>
                </div>
                <div>
                  <span className="text-gray text-sm">Patient</span>
                  <div className="font-medium">{selectedClaim.patientName}</div>
                </div>
                <div>
                  <span className="text-gray text-sm">Type</span>
                  <div className="font-medium">{selectedClaim.type}</div>
                </div>
                <div>
                  <span className="text-gray text-sm">Date</span>
                  <div className="font-medium">{selectedClaim.date}</div>
                </div>
                <div>
                  <span className="text-gray text-sm">Amount</span>
                  <div className="font-medium text-primary">฿ {selectedClaim.amount.toLocaleString()}</div>
                </div>
                <div>
                  <span className="text-gray text-sm">Status</span>
                  <div>
                    <span className={`badge ${
                      selectedClaim.status === 'Approved' ? 'badge-success' : 
                      selectedClaim.status === 'Pending' ? 'badge-warning' : 
                      selectedClaim.status === 'Processing' ? 'badge-warning' : 'badge-danger'
                    }`}>
                      {selectedClaim.status}
                    </span>
                  </div>
                </div>
              </div>

              <hr className="divider mb-6" />

              <h3 className="mb-4">Required Documents</h3>
              {selectedClaim.documentsUploaded ? (
                <div className="p-4 bg-success-light border-success rounded-lg flex items-center gap-3">
                  <div className="bg-success text-white p-2 rounded-full">✓</div>
                  <div>
                    <div className="font-medium">All documents uploaded</div>
                    <div className="text-sm text-gray">Documents are saved in SQLite and Server.</div>
                  </div>
                </div>
              ) : (
                <div className="upload-container">
                  <div className="upload-box" onClick={() => fileInputRef.current?.click()}>
                    <Upload size={32} className="text-primary mb-2" />
                    <p className="font-medium">Medical Certificate / Invoice</p>
                    <p className="text-sm text-gray mt-1">Upload required missing documents</p>
                    <button className="btn btn-primary mt-4 w-full" disabled={isUploading}>
                      {isUploading ? 'Uploading...' : 'Browse & Upload'}
                    </button>
                    <input 
                      type="file" 
                      className="hidden" 
                      ref={fileInputRef} 
                      onChange={handleFileUpload} 
                      accept=".pdf,.jpg,.jpeg,.png"
                    />
                  </div>
                  <div className="upload-info">
                    <h4 className="text-sm font-semibold mb-2">Supported Formats:</h4>
                    <ul className="text-sm text-gray flex-col gap-2">
                      <li>• PDF (Max 5MB)</li>
                      <li>• JPG / PNG (Max 5MB)</li>
                    </ul>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="empty-state">
              <FileText size={48} className="text-gray mb-4 opacity-50" />
              <h3>Select a Claim</h3>
              <p className="text-gray mt-2">Choose a claim from the list to view details and upload documents.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ClaimInquiry;
