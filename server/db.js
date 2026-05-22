const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const dbPath = path.resolve(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database', err.message);
  } else {
    console.log('Connected to the SQLite database.');
    db.serialize(() => {
      // Create Insured Members Table
      db.run(`CREATE TABLE IF NOT EXISTS insured_members (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        idNo TEXT UNIQUE,
        firstName TEXT,
        lastName TEXT,
        policyNo TEXT,
        dob TEXT,
        gender TEXT,
        status TEXT,
        ipdRoomBoardLimit INTEGER,
        ipdRoomBoardUsed INTEGER,
        ipdSurgeryLimit INTEGER,
        ipdSurgeryUsed INTEGER,
        opdAnnualLimit INTEGER,
        opdUsed INTEGER,
        opdPerVisitLimit INTEGER
      )`);

      // Create Pending Transactions Table
      db.run(`CREATE TABLE IF NOT EXISTS pending_transactions (
        id TEXT PRIMARY KEY,
        memberIdNo TEXT,
        date TEXT,
        type TEXT,
        hospital TEXT,
        amount INTEGER,
        status TEXT,
        FOREIGN KEY(memberIdNo) REFERENCES insured_members(idNo)
      )`);

      // Create Claims Table
      db.run(`CREATE TABLE IF NOT EXISTS claims (
        claimId TEXT PRIMARY KEY,
        patientName TEXT,
        idNo TEXT,
        type TEXT,
        date TEXT,
        amount INTEGER,
        status TEXT,
        documentsUploaded INTEGER,
        billNo TEXT,
        diagnosisCode TEXT,
        healthIndicator TEXT,
        notes TEXT
      )`);

      // Create Bills Table
      db.run(`CREATE TABLE IF NOT EXISTS bills (
        billNo TEXT PRIMARY KEY,
        submitDate TEXT,
        totalAmount INTEGER,
        claimCount INTEGER,
        status TEXT,
        paidDate TEXT
      )`);

      // Seed Data
      db.get("SELECT count(*) as count FROM insured_members", (err, row) => {
        if (row.count === 0) {
          console.log("Seeding initial data...");
          
          // Seed Members
          const stmtMember = db.prepare(`INSERT INTO insured_members 
            (idNo, firstName, lastName, policyNo, dob, gender, status, 
            ipdRoomBoardLimit, ipdRoomBoardUsed, ipdSurgeryLimit, ipdSurgeryUsed, 
            opdAnnualLimit, opdUsed, opdPerVisitLimit) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
          
          stmtMember.run('1100223344556', 'Somchai', 'Rakdee', 'POL-0012345', '1980-05-15', 'Male', 'Active', 5000, 0, 100000, 25000, 20000, 5000, 2000);
          stmtMember.run('2200334455667', 'Manee', 'Jaidee', 'POL-0098765', '1992-11-20', 'Female', 'Active', 8000, 16000, 200000, 0, 30000, 28000, 3000);
          stmtMember.finalize();

          // Seed Pending Transactions
          const stmtTxn = db.prepare(`INSERT INTO pending_transactions (id, memberIdNo, date, type, hospital, amount, status) VALUES (?, ?, ?, ?, ?, ?, ?)`);
          stmtTxn.run('TXN-99881', '1100223344556', '2026-05-20', 'OPD', 'Bangkok Hospital', 1500, 'Processing');
          stmtTxn.finalize();

          // Seed Claims
          const stmtClaim = db.prepare(`INSERT INTO claims (claimId, patientName, type, date, amount, status, documentsUploaded) VALUES (?, ?, ?, ?, ?, ?, ?)`);
          stmtClaim.run('CLM-202605-001', 'Somchai Rakdee', 'OPD', '2026-05-18', 1800, 'Pending', 0);
          stmtClaim.run('CLM-202605-002', 'Manee Jaidee', 'IPD', '2026-05-10', 45000, 'Approved', 1);
          stmtClaim.run('CLM-202605-003', 'Wichai Suksant', 'OPD', '2026-05-21', 2200, 'Required Documents', 0);
          stmtClaim.finalize();

          // Seed Bills
          const stmtBill = db.prepare(`INSERT INTO bills (billNo, submitDate, totalAmount, claimCount, status, paidDate) VALUES (?, ?, ?, ?, ?, ?)`);
          stmtBill.run('INV-HOSP-001', '2026-05-01', 125000, 45, 'Paid', '2026-05-15');
          stmtBill.run('INV-HOSP-002', '2026-05-15', 84000, 32, 'Processing', null);
          stmtBill.finalize();
        }
      });
    });
  }
});

module.exports = db;
