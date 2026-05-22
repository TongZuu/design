export const mockInsuredMembers = [
  {
    idNo: "1100223344556",
    firstName: "Somchai",
    lastName: "Rakdee",
    policyNo: "POL-0012345",
    dob: "1980-05-15",
    gender: "Male",
    status: "Active",
    benefits: {
      ipd: {
        roomBoardLimit: 5000,
        roomBoardUsed: 0,
        surgeryLimit: 100000,
        surgeryUsed: 25000,
        balance: 75000
      },
      opd: {
        annualLimit: 20000,
        used: 5000,
        balance: 15000,
        perVisitLimit: 2000
      }
    },
    pendingTransactions: [
      { id: "TXN-99881", date: "2026-05-20", type: "OPD", hospital: "Bangkok Hospital", amount: 1500, status: "Processing" }
    ]
  },
  {
    idNo: "2200334455667",
    firstName: "Manee",
    lastName: "Jaidee",
    policyNo: "POL-0098765",
    dob: "1992-11-20",
    gender: "Female",
    status: "Active",
    benefits: {
      ipd: {
        roomBoardLimit: 8000,
        roomBoardUsed: 16000,
        surgeryLimit: 200000,
        surgeryUsed: 0,
        balance: 200000
      },
      opd: {
        annualLimit: 30000,
        used: 28000,
        balance: 2000,
        perVisitLimit: 3000
      }
    },
    pendingTransactions: []
  }
];

export const mockClaims = [
  {
    claimId: "CLM-202605-001",
    patientName: "Somchai Rakdee",
    type: "OPD",
    date: "2026-05-18",
    amount: 1800,
    status: "Pending",
    documentsUploaded: false
  },
  {
    claimId: "CLM-202605-002",
    patientName: "Manee Jaidee",
    type: "IPD",
    date: "2026-05-10",
    amount: 45000,
    status: "Approved",
    documentsUploaded: true
  },
  {
    claimId: "CLM-202605-003",
    patientName: "Wichai Suksant",
    type: "OPD",
    date: "2026-05-21",
    amount: 2200,
    status: "Required Documents",
    documentsUploaded: false
  }
];

export const mockBills = [
  {
    billNo: "INV-HOSP-001",
    submitDate: "2026-05-01",
    totalAmount: 125000,
    claimCount: 45,
    status: "Paid",
    paidDate: "2026-05-15"
  },
  {
    billNo: "INV-HOSP-002",
    submitDate: "2026-05-15",
    totalAmount: 84000,
    claimCount: 32,
    status: "Processing",
    paidDate: null
  }
];
