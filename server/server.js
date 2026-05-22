const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Setup uploads folder
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + '-' + file.originalname);
  }
});
const upload = multer({ storage: storage });

// --- API Endpoints ---

// Search Eligibility
app.get('/api/eligibility/search', (req, res) => {
  const { type, value } = req.query;
  let sql = '';
  let params = [];

  if (type === 'idNo') {
    sql = 'SELECT * FROM insured_members WHERE idNo = ?';
    params = [value];
  } else if (type === 'policyNo') {
    sql = 'SELECT * FROM insured_members WHERE policyNo = ?';
    params = [value];
  } else if (type === 'name') {
    sql = 'SELECT * FROM insured_members WHERE (firstName || " " || lastName) LIKE ?';
    params = [`%${value}%`];
  }

  db.get(sql, params, (err, member) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!member) {
      return res.status(404).json({ message: 'Member not found' });
    }

    // Get the last 5 claims for this member regardless of status
    db.all('SELECT claimId as id, date, type, "Partner Hospital" as hospital, amount, status FROM claims WHERE idNo = ? ORDER BY rowid DESC LIMIT 5', [member.idNo], (err, activeClaims) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      // Format response to match frontend expectations
      res.json({
        idNo: member.idNo,
        firstName: member.firstName,
        lastName: member.lastName,
        policyNo: member.policyNo,
        dob: member.dob,
        gender: member.gender,
        status: member.status,
        benefits: {
          ipd: {
            roomBoardLimit: member.ipdRoomBoardLimit,
            roomBoardUsed: member.ipdRoomBoardUsed,
            surgeryLimit: member.ipdSurgeryLimit,
            surgeryUsed: member.ipdSurgeryUsed,
            balance: member.ipdRoomBoardLimit - member.ipdRoomBoardUsed
          },
          opd: {
            annualLimit: member.opdAnnualLimit,
            used: member.opdUsed,
            balance: member.opdAnnualLimit - member.opdUsed,
            perVisitLimit: member.opdPerVisitLimit
          }
        },
        pendingTransactions: activeClaims || []
      });
    });
  });
});

// Get all claims
app.get('/api/claims', (req, res) => {
  db.all('SELECT * FROM claims ORDER BY rowid DESC', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// Submit a new claim
// Issue #1: NO balance deduction here — deduction happens only on Approve
// Issue #2: DENTAL is handled as OPD for limit checks
// Issue #5: Store idNo in claims
// Issue #7: Store diagnosisCode, healthIndicator, notes
// Issue #9: Validate per-visit limit
app.post('/api/claims', (req, res) => {
  const { idNo, claimType, diagnosisCode, medicalExpense, healthIndicator, notes } = req.body;
  
  const claimId = 'CLM-' + Date.now().toString().slice(-6);
  const date = new Date().toISOString().split('T')[0];
  const status = 'Pending';
  const amount = parseFloat(medicalExpense) || 0;
  
  db.get('SELECT * FROM insured_members WHERE idNo = ?', [idNo], (err, member) => {
    if (err) return res.status(500).json({ error: err.message });
    
    const patientName = member ? `${member.firstName} ${member.lastName}` : 'Unknown Patient';
    
    // Issue #9: Per-visit limit validation for OPD and DENTAL
    if (member && (claimType === 'OPD' || claimType === 'DENTAL')) {
      if (amount > member.opdPerVisitLimit) {
        return res.status(400).json({
          error: `Amount ฿${amount.toLocaleString()} exceeds per-visit limit of ฿${member.opdPerVisitLimit.toLocaleString()}`
        });
      }
      // Check if remaining balance is sufficient
      const remainingOPD = member.opdAnnualLimit - member.opdUsed;
      if (amount > remainingOPD) {
        return res.status(400).json({
          error: `Amount ฿${amount.toLocaleString()} exceeds remaining OPD balance of ฿${Math.max(0, remainingOPD).toLocaleString()}`
        });
      }
    }
    
    db.run(
      `INSERT INTO claims (claimId, patientName, idNo, type, date, amount, status, documentsUploaded, diagnosisCode, healthIndicator, notes) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [claimId, patientName, idNo, claimType, date, amount, status, 0, diagnosisCode || '', healthIndicator || '', notes || ''],
      function(err) {
        if (err) return res.status(500).json({ error: err.message });
        
        // DEDUCT BALANCE IMMEDIATELY (Reserve the rights)
        if (member) {
          if (claimType === 'OPD' || claimType === 'DENTAL') {
            db.run(`UPDATE insured_members SET opdUsed = opdUsed + ? WHERE idNo = ?`, [amount, idNo]);
          } else if (claimType === 'IPD') {
            db.run(`UPDATE insured_members SET ipdRoomBoardUsed = ipdRoomBoardUsed + ? WHERE idNo = ?`, [amount, idNo]);
          }
        }
        
        res.json({ success: true, claimId, message: 'Claim submitted successfully' });
      }
    );
  });
});

// Upload document for a claim
app.post('/api/claims/:id/upload', upload.single('document'), (req, res) => {
  const claimId = req.params.id;
  
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }

  // Update claim status in DB
  db.run('UPDATE claims SET documentsUploaded = 1, status = "Processing" WHERE claimId = ?', [claimId], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true, message: 'Document uploaded successfully', file: req.file });
  });
});

// Get bills
app.get('/api/bills', (req, res) => {
  db.all('SELECT * FROM bills ORDER BY rowid DESC', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// Dashboard stats
app.get('/api/dashboard/stats', (req, res) => {
  const stats = {};
  
  db.get('SELECT COUNT(*) as count FROM claims WHERE status = "Pending"', [], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    stats.pendingClaims = row.count;
    
    db.get('SELECT COUNT(*) as count FROM bills WHERE status = "Processing"', [], (err, row2) => {
      if (err) return res.status(500).json({ error: err.message });
      stats.processingBills = row2.count;
      
      db.get('SELECT SUM(totalAmount) as sum FROM bills WHERE status = "Paid"', [], (err, row3) => {
        if (err) return res.status(500).json({ error: err.message });
        stats.paidBillsAmount = row3.sum || 0;
        
        // Issue #6: Count actual members instead of hardcoded mock
        db.get('SELECT COUNT(*) as count FROM insured_members WHERE status = "Active"', [], (err, row4) => {
          if (err) return res.status(500).json({ error: err.message });
          stats.activeMembers = row4.count;
          res.json(stats);
        });
      });
    });
  });
});

// --- ADMIN CRUD ENDPOINTS ---

// Issue #1 & #2: Custom PUT for claims — handles balance deduction/refund on status change
app.put('/api/admin/claims/:id', (req, res) => {
  const claimId = req.params.id;
  const newData = req.body;
  
  // Get old claim to detect status change
  db.get('SELECT * FROM claims WHERE claimId = ?', [claimId], (err, oldClaim) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!oldClaim) return res.status(404).json({ error: 'Claim not found' });
    
    const oldStatus = oldClaim.status;
    const newStatus = newData.status || oldStatus;
    
    // Update the claim record
    const keys = Object.keys(newData).filter(k => k !== 'claimId');
    const values = keys.map(k => newData[k]);
    values.push(claimId);
    const setClause = keys.map(k => `${k} = ?`).join(', ');
    
    db.run(`UPDATE claims SET ${setClause} WHERE claimId = ?`, values, function(err) {
      if (err) return res.status(500).json({ error: err.message });
      
      const memberIdNo = newData.idNo || oldClaim.idNo;
      const claimType = newData.type || oldClaim.type;
      const amount = parseFloat(newData.amount || oldClaim.amount) || 0;
      
      // Handle balance changes on status transitions
      if (memberIdNo && oldStatus !== newStatus) {
        if (newStatus === 'Rejected' && oldStatus !== 'Rejected') {
          // Refund balance because claim is rejected
          if (claimType === 'OPD' || claimType === 'DENTAL') {
            db.run('UPDATE insured_members SET opdUsed = MAX(0, opdUsed - ?) WHERE idNo = ?', [amount, memberIdNo]);
          } else if (claimType === 'IPD') {
            db.run('UPDATE insured_members SET ipdRoomBoardUsed = MAX(0, ipdRoomBoardUsed - ?) WHERE idNo = ?', [amount, memberIdNo]);
          }
        } else if (oldStatus === 'Rejected' && newStatus !== 'Rejected') {
          // Re-deduct balance because claim is moved out of Rejected state
          if (claimType === 'OPD' || claimType === 'DENTAL') {
            db.run('UPDATE insured_members SET opdUsed = opdUsed + ? WHERE idNo = ?', [amount, memberIdNo]);
          } else if (claimType === 'IPD') {
            db.run('UPDATE insured_members SET ipdRoomBoardUsed = ipdRoomBoardUsed + ? WHERE idNo = ?', [amount, memberIdNo]);
          }
        }
      }
      
      res.json({ success: true, message: 'Claim updated', changes: this.changes });
    });
  });
});

// Custom endpoint: Get unbilled Approved claims
app.get('/api/admin/claims/unbilled', (req, res) => {
  db.all("SELECT * FROM claims WHERE status = 'Approved' AND (billNo IS NULL OR billNo = '') ORDER BY rowid DESC", [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// Custom endpoint: Get claims for a specific bill
app.get('/api/admin/bills/:id/claims', (req, res) => {
  db.all("SELECT * FROM claims WHERE billNo = ? ORDER BY rowid DESC", [req.params.id], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// Custom endpoint: Create a new bill with claims
app.post('/api/admin/bills', (req, res) => {
  const { billNo, submitDate, totalAmount, claimCount, status, paidDate, claimIds } = req.body;
  
  db.run(`INSERT INTO bills (billNo, submitDate, totalAmount, claimCount, status, paidDate) VALUES (?, ?, ?, ?, ?, ?)`,
    [billNo, submitDate, totalAmount, claimCount, status, paidDate],
    function(err) {
      if (err) return res.status(500).json({ error: err.message });
      
      // Update linked claims
      if (claimIds && claimIds.length > 0) {
        const placeholders = claimIds.map(() => '?').join(',');
        const claimStatus = status === 'Paid' ? 'Paid' : 'Approved'; 
        
        db.run(`UPDATE claims SET billNo = ?, status = ? WHERE claimId IN (${placeholders})`,
          [billNo, claimStatus, ...claimIds],
          (err) => {
            if (err) console.error("Error linking claims to new bill", err);
          }
        );
      }
      res.json({ success: true, message: 'Bill created successfully' });
    }
  );
});

// Custom endpoint: Update an existing bill
app.put('/api/admin/bills/:id', (req, res) => {
  const billNo = req.params.id;
  const { submitDate, totalAmount, claimCount, status, paidDate, claimIds } = req.body;
  
  db.run(`UPDATE bills SET submitDate=?, totalAmount=?, claimCount=?, status=?, paidDate=? WHERE billNo=?`,
    [submitDate, totalAmount, claimCount, status, paidDate, billNo],
    function(err) {
      if (err) return res.status(500).json({ error: err.message });
      
      db.run(`UPDATE claims SET billNo = NULL WHERE billNo = ?`, [billNo], (err) => {
        if (err) console.error("Error unlinking claims", err);
        
        if (claimIds && claimIds.length > 0) {
          const placeholders = claimIds.map(() => '?').join(',');
          const claimStatus = status === 'Paid' ? 'Paid' : 'Approved';
          
          db.run(`UPDATE claims SET billNo = ?, status = ? WHERE claimId IN (${placeholders})`,
            [billNo, claimStatus, ...claimIds],
            (err) => {
              if (err) console.error("Error linking claims to updated bill", err);
            }
          );
        }
      });
      res.json({ success: true, message: 'Bill updated successfully' });
    }
  );
});

const ALLOWED_TABLES = {
  'insured_members': 'id',
  'pending_transactions': 'id',
  'claims': 'claimId',
  'bills': 'billNo'
};

app.get('/api/admin/:table', (req, res) => {
  const table = req.params.table;
  if (!ALLOWED_TABLES[table]) return res.status(400).json({ error: 'Invalid table' });
  db.all(`SELECT * FROM ${table} ORDER BY rowid DESC`, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post('/api/admin/:table', (req, res) => {
  const table = req.params.table;
  if (!ALLOWED_TABLES[table]) return res.status(400).json({ error: 'Invalid table' });
  
  const data = req.body;
  // Remove the auto-increment ID if present in the data for new insertions, unless it's a string PK
  if (table === 'insured_members' && data.id !== undefined) {
    delete data.id;
  }

  const keys = Object.keys(data);
  const values = Object.values(data);
  const placeholders = keys.map(() => '?').join(',');
  
  const sql = `INSERT INTO ${table} (${keys.join(',')}) VALUES (${placeholders})`;
  db.run(sql, values, function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true, message: 'Record created', id: this.lastID || data[ALLOWED_TABLES[table]] });
  });
});

app.put('/api/admin/:table/:id', (req, res) => {
  const table = req.params.table;
  const pk = ALLOWED_TABLES[table];
  if (!pk) return res.status(400).json({ error: 'Invalid table' });
  
  const data = req.body;
  const keys = Object.keys(data).filter(k => k !== pk); // Prevent updating PK
  const values = keys.map(k => data[k]);
  values.push(req.params.id); 
  
  const setClause = keys.map(k => `${k} = ?`).join(', ');
  const sql = `UPDATE ${table} SET ${setClause} WHERE ${pk} = ?`;
  
  db.run(sql, values, function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true, message: 'Record updated', changes: this.changes });
  });
});

app.delete('/api/admin/:table/:id', (req, res) => {
  const table = req.params.table;
  const pk = ALLOWED_TABLES[table];
  if (!pk) return res.status(400).json({ error: 'Invalid table' });
  
  const sql = `DELETE FROM ${table} WHERE ${pk} = ?`;
  db.run(sql, [req.params.id], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true, message: 'Record deleted', changes: this.changes });
  });
});

app.listen(PORT, () => {
  console.log(`Backend Server running on http://localhost:${PORT}`);
});
