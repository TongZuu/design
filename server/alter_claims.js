const db = require('./db.js');

const columns = [
  'idNo TEXT',
  'diagnosisCode TEXT', 
  'healthIndicator TEXT',
  'notes TEXT'
];

let done = 0;
columns.forEach(col => {
  db.run('ALTER TABLE claims ADD COLUMN ' + col, (err) => {
    if (err) console.log('Skip (already exists):', col);
    else console.log('Added column:', col);
    done++;
    if (done === columns.length) {
      console.log('Done!');
      setTimeout(() => process.exit(0), 500);
    }
  });
});
