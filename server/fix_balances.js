const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
  console.log("=== Balance Readjustment (Pending/Approved/Paid) ===");

  // 1. Reset ALL member balances to 0
  db.run(`UPDATE insured_members SET opdUsed = 0, ipdRoomBoardUsed = 0`, (err) => {
    if (err) console.error("Error resetting:", err);
    else console.log("1. Reset all balances to 0");
  });

  // 2. Recalculate based on Pending, Approved, or Paid claims
  db.all(`SELECT * FROM claims WHERE status IN ('Pending', 'Approved', 'Paid')`, [], (err, claims) => {
    if (err) { console.error(err); return; }

    console.log(`2. Found ${claims.length} Active claims to process`);

    claims.forEach(claim => {
      if (!claim.idNo) {
        console.warn(`   Skip ${claim.claimId} - no idNo stored`);
        return;
      }

      if (claim.type === 'OPD' || claim.type === 'DENTAL') {
        db.run(`UPDATE insured_members SET opdUsed = opdUsed + ? WHERE idNo = ?`, 
          [claim.amount, claim.idNo]);
        console.log(`   OPD +${claim.amount} for ${claim.idNo} (${claim.claimId})`);
      } else if (claim.type === 'IPD') {
        db.run(`UPDATE insured_members SET ipdRoomBoardUsed = ipdRoomBoardUsed + ? WHERE idNo = ?`, 
          [claim.amount, claim.idNo]);
        console.log(`   IPD +${claim.amount} for ${claim.idNo} (${claim.claimId})`);
      }
    });

    // 3. Show final balances
    setTimeout(() => {
      db.all(`SELECT idNo, firstName, lastName, opdUsed, opdAnnualLimit, ipdRoomBoardUsed, ipdRoomBoardLimit FROM insured_members`, [], (err, members) => {
        if (err) { console.error(err); return; }
        console.log("\n=== Final Member Balances ===");
        members.forEach(m => {
          console.log(`${m.firstName} ${m.lastName} (${m.idNo}):`);
          console.log(`  OPD: Used ${m.opdUsed} / Limit ${m.opdAnnualLimit} → Balance ${m.opdAnnualLimit - m.opdUsed}`);
          console.log(`  IPD: Used ${m.ipdRoomBoardUsed} / Limit ${m.ipdRoomBoardLimit} → Balance ${m.ipdRoomBoardLimit - m.ipdRoomBoardUsed}`);
        });
        console.log("\nDone!");
        setTimeout(() => process.exit(0), 500);
      });
    }, 1000);
  });
});
