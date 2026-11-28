// Home Ledger v3 — the Rivera household's own budget record for November 2026.
//
// Design rule for this file: category actuals are never typed by hand.
// The app sums them from the transactions below, so the dashboard totals,
// the budget bars, the planner and the reports can never disagree with
// each other. Income minus spending equals the month's surplus, checked
// in code. Every bill's November payment is a transaction below, every
// goal's monthly contribution adds to the November savings transfer, and
// every history month balances (income − spending = saved). The history
// now runs twenty-four months, so the reports can compare the last
// twelve months with the twelve before them.

export const HOUSEHOLD = {
  name: 'The Rivera Household',
  members: 'Maya & Tom Rivera, and Sofia (7)',
  month: 'November 2026',
  monthKey: '2026-11',
  today: '26 November 2026',
  currency: '$',
};

export const INCOME = [
  { source: 'Maya Rivera — salary, Northside Clinic', amount: 3850, day: 1 },
  { source: 'Tom Rivera — salary, Riverton Logistics', amount: 2900, day: 1 },
  { source: 'Freelance design — Maya, three logo jobs', amount: 850, day: 18 },
  { source: 'Overtime — Tom, Riverton Logistics, two Saturdays', amount: 300, day: 15 },
];

export const CATEGORIES = [
  { id: 'housing', label: 'Housing', budget: 1750, color: '#27694f' },
  { id: 'utilities', label: 'Utilities', budget: 360, color: '#3e7ca6' },
  { id: 'groceries', label: 'Groceries', budget: 820, color: '#5b8c3e' },
  { id: 'dining', label: 'Dining out', budget: 280, color: '#c96a2b' },
  { id: 'transport', label: 'Transport', budget: 520, color: '#7a5ea8' },
  { id: 'childcare', label: 'Childcare', budget: 1000, color: '#b0497a' },
  { id: 'health', label: 'Health', budget: 350, color: '#2e7d6b' },
  { id: 'entertainment', label: 'Entertainment', budget: 220, color: '#a67c2e' },
  { id: 'clothing', label: 'Clothing', budget: 150, color: '#4f6d8a' },
  { id: 'personal', label: 'Personal', budget: 220, color: '#8a6d3b' },
  { id: 'savings', label: 'Savings', budget: 1200, color: '#1f5c46' },
  { id: 'debt', label: 'Debt payments', budget: 280, color: '#8c3b2e' },
  { id: 'misc', label: 'Miscellaneous', budget: 120, color: '#6b7280' },
];

// 92 transactions, November 2026. Category totals (summed by the app):
// Housing 1692, Utilities 340, Groceries 791, Dining out 366,
// Transport 507, Childcare 1045, Health 244, Entertainment 210,
// Clothing 122, Personal 197, Savings 1200, Debt payments 265,
// Miscellaneous 101. Total spent: 7,080. Income 7,900.
// Month surplus: 820. Savings rate: 15%.
export const TRANSACTIONS = [
  { id: 't01', date: '2026-11-01', merchant: 'Maple Court Apartments', category: 'housing', amount: 1650, note: 'Monthly rent' },
  { id: 't02', date: '2026-11-01', merchant: 'Little Oaks Daycare', category: 'childcare', amount: 880, note: 'November daycare' },
  { id: 't03', date: '2026-11-01', merchant: 'Metro Transit', category: 'transport', amount: 110, note: 'Monthly bus pass' },
  { id: 't04', date: '2026-11-01', merchant: 'StreamFlix', category: 'entertainment', amount: 15, note: 'Streaming subscription' },
  { id: 't05', date: '2026-11-02', merchant: 'GreenMart', category: 'groceries', amount: 86, note: 'Weekly shop' },
  { id: 't06', date: '2026-11-02', merchant: 'FitLife Gym', category: 'health', amount: 45, note: 'Monthly membership' },
  { id: 't07', date: '2026-11-03', merchant: "SafeHome Insurance", category: 'housing', amount: 42, note: "Renter's insurance" },
  { id: 't08', date: '2026-11-03', merchant: 'Riverton Auto Finance', category: 'debt', amount: 185, note: 'Car loan, payment 9 of 36' },
  { id: 't09', date: '2026-11-03', merchant: 'Noodle House', category: 'dining', amount: 28, note: 'Dinner, family of three' },
  { id: 't10', date: '2026-11-03', merchant: 'Shell Station', category: 'transport', amount: 24, note: 'Fuel' },
  { id: 't11', date: '2026-11-05', merchant: 'Corner Market', category: 'groceries', amount: 62, note: 'Midweek top-up' },
  { id: 't12', date: '2026-11-05', merchant: 'SafeDrive Auto', category: 'transport', amount: 148, note: 'Car insurance' },
  { id: 't13', date: '2026-11-05', merchant: 'Rivera Family Bank', category: 'savings', amount: 1200, note: 'Emergency fund transfer' },
  { id: 't14', date: '2026-11-05', merchant: 'Taco Truck', category: 'dining', amount: 20, note: 'Lunch, Sofia’s choice' },
  { id: 't15', date: '2026-11-06', merchant: 'HealthPlus Pharmacy', category: 'health', amount: 21, note: 'Prescriptions' },
  { id: 't16', date: '2026-11-06', merchant: 'Cafe Luna', category: 'dining', amount: 32, note: 'Lunch with a friend' },
  { id: 't17', date: '2026-11-07', merchant: 'GreenMart', category: 'groceries', amount: 74, note: 'Weekly shop' },
  { id: 't18', date: '2026-11-07', merchant: 'Main St Barbers', category: 'personal', amount: 45, note: 'Haircut, Tom' },
  { id: 't19', date: '2026-11-07', merchant: 'Shell Station', category: 'transport', amount: 21, note: 'Fuel' },
  { id: 't20', date: '2026-11-07', merchant: 'Piano Lessons — Mrs. Alvarez', category: 'childcare', amount: 30, note: "Sofia's piano lesson" },
  { id: 't21', date: '2026-11-08', merchant: 'City Power & Light', category: 'utilities', amount: 96, note: 'Electric bill' },
  { id: 't22', date: '2026-11-08', merchant: 'North Outfitters', category: 'clothing', amount: 38, note: 'Winter coat, Tom' },
  { id: 't23', date: '2026-11-08', merchant: 'Cineplex', category: 'entertainment', amount: 19, note: 'Movie night' },
  { id: 't24', date: '2026-11-09', merchant: 'Corner Market', category: 'groceries', amount: 58, note: 'Top-up shop' },
  { id: 't25', date: '2026-11-09', merchant: 'Burger Barn', category: 'dining', amount: 34, note: 'Takeaway Friday' },
  { id: 't26', date: '2026-11-09', merchant: 'Paper & Pine', category: 'misc', amount: 26, note: 'Birthday gift' },
  { id: 't27', date: '2026-11-10', merchant: 'Riverton Water Dept', category: 'utilities', amount: 54, note: 'Water bill' },
  { id: 't28', date: '2026-11-10', merchant: 'Shell Station', category: 'transport', amount: 28, note: 'Fuel' },
  { id: 't29', date: '2026-11-10', merchant: 'Cafe Luna', category: 'dining', amount: 22, note: 'Coffee and cake' },
  { id: 't30', date: '2026-11-12', merchant: 'GreenMart', category: 'groceries', amount: 54, note: 'Weekly shop' },
  { id: 't31', date: '2026-11-12', merchant: 'Home & Hearth', category: 'personal', amount: 31, note: 'Household items' },
  { id: 't32', date: '2026-11-13', merchant: 'Pizza Roma', category: 'dining', amount: 24, note: 'Friday pizza night' },
  { id: 't33', date: '2026-11-14', merchant: 'Corner Market', category: 'groceries', amount: 42, note: 'Top-up shop' },
  { id: 't34', date: '2026-11-14', merchant: 'Bright Smile Dental', category: 'health', amount: 120, note: 'Check-up copay' },
  { id: 't35', date: '2026-11-14', merchant: 'City Parking', category: 'transport', amount: 20, note: 'Downtown parking' },
  { id: 't36', date: '2026-11-14', merchant: 'North Outfitters', category: 'clothing', amount: 26, note: 'Scarf and gloves' },
  { id: 't37', date: '2026-11-15', merchant: 'NorthLink Broadband', category: 'utilities', amount: 65, note: 'Internet, 200 Mbps' },
  { id: 't38', date: '2026-11-15', merchant: 'Cafe Luna', category: 'dining', amount: 17, note: 'Morning coffee' },
  { id: 't39', date: '2026-11-15', merchant: 'Cineplex', category: 'entertainment', amount: 15, note: 'Sunday matinee' },
  { id: 't40', date: '2026-11-16', merchant: 'GreenMart', category: 'groceries', amount: 68, note: 'Weekly shop' },
  { id: 't41', date: '2026-11-16', merchant: 'Paper & Pine', category: 'misc', amount: 12, note: 'Gift wrap and card' },
  { id: 't42', date: '2026-11-17', merchant: 'Rivera Family Bank', category: 'debt', amount: 55, note: 'Credit card payment' },
  { id: 't43', date: '2026-11-17', merchant: 'Noodle House', category: 'dining', amount: 28, note: 'Dinner, family of three' },
  { id: 't44', date: '2026-11-18', merchant: 'Shell Station', category: 'transport', amount: 24, note: 'Fuel' },
  { id: 't45', date: '2026-11-18', merchant: 'Glow Salon', category: 'personal', amount: 68, note: 'Hair colour, Maya' },
  { id: 't46', date: '2026-11-19', merchant: 'GreenMart', category: 'groceries', amount: 53, note: 'Weekly shop' },
  { id: 't47', date: '2026-11-19', merchant: 'HealthPlus Pharmacy', category: 'health', amount: 17, note: 'Vitamins' },
  { id: 't48', date: '2026-11-19', merchant: 'City Parking', category: 'transport', amount: 16, note: 'Downtown parking' },
  { id: 't49', date: '2026-11-20', merchant: 'BlueMobile', category: 'utilities', amount: 78, note: 'Two mobile lines' },
  { id: 't50', date: '2026-11-20', merchant: 'Sushi Yama', category: 'dining', amount: 38, note: 'Date night' },
  { id: 't51', date: '2026-11-21', merchant: 'Farmers Market', category: 'groceries', amount: 49, note: 'Saturday market' },
  { id: 't52', date: '2026-11-21', merchant: 'Kids Kicks', category: 'clothing', amount: 42, note: "Children's shoes, Sofia" },
  { id: 't53', date: '2026-11-21', merchant: 'Piano Lessons — Mrs. Alvarez', category: 'childcare', amount: 30, note: "Sofia's piano lesson" },
  { id: 't54', date: '2026-11-22', merchant: 'Shell Station', category: 'transport', amount: 26, note: 'Fuel' },
  { id: 't55', date: '2026-11-22', merchant: 'TicketHub', category: 'entertainment', amount: 49, note: 'Concert tickets, x2' },
  { id: 't56', date: '2026-11-22', merchant: 'Taco Truck', category: 'dining', amount: 25, note: 'Lunch, Sofia’s choice' },
  { id: 't57', date: '2026-11-23', merchant: 'Corner Market', category: 'groceries', amount: 38, note: 'Top-up shop' },
  { id: 't58', date: '2026-11-23', merchant: 'Cafe Luna', category: 'dining', amount: 21, note: 'Coffee and cake' },
  { id: 't59', date: '2026-11-24', merchant: 'HealthPlus Pharmacy', category: 'health', amount: 22, note: 'Cold medicine' },
  { id: 't60', date: '2026-11-24', merchant: 'Riverside Theatre', category: 'entertainment', amount: 40, note: 'Family show' },
  { id: 't61', date: '2026-11-24', merchant: 'Burger Barn', category: 'dining', amount: 14, note: 'Takeaway lunch' },
  { id: 't62', date: '2026-11-24', merchant: 'Office Depot', category: 'misc', amount: 27, note: 'Stationery' },
  { id: 't63', date: '2026-11-25', merchant: 'GreenMart', category: 'groceries', amount: 59, note: 'Weekly shop' },
  { id: 't64', date: '2026-11-25', merchant: 'Shell Station', category: 'transport', amount: 22, note: 'Fuel' },
  { id: 't65', date: '2026-11-25', merchant: 'Home & Hearth', category: 'personal', amount: 23, note: 'Candles and soap' },
  { id: 't66', date: '2026-11-26', merchant: 'GreenMart', category: 'groceries', amount: 45, note: 'Weekly shop' },
  { id: 't67', date: '2026-11-26', merchant: 'Cafe Luna', category: 'dining', amount: 24, note: 'Morning coffee' },
  // v3 additions: three new recurring bills, a third debt, and the small
  // everyday spending a real household ledger holds — coffees, top-ups,
  // a board game, winter socks, wrapping paper.
  { id: 't68', date: '2026-11-05', merchant: 'Riverton Schools — lunch program', category: 'childcare', amount: 65, note: "Sofia's school lunches" },
  { id: 't69', date: '2026-11-10', merchant: 'Riverton Pool — swimming lessons', category: 'childcare', amount: 40, note: "Sofia's Tuesday swim class" },
  { id: 't70', date: '2026-11-12', merchant: 'CloudBox Family', category: 'misc', amount: 12, note: 'Family photo storage' },
  { id: 't71', date: '2026-11-15', merchant: 'HomeStore Card', category: 'debt', amount: 25, note: 'Store card payment' },
  { id: 't72', date: '2026-11-21', merchant: 'City Gas Co', category: 'utilities', amount: 47, note: 'Gas bill' },
  { id: 't73', date: '2026-11-23', merchant: 'GreenMart', category: 'groceries', amount: 42, note: 'Thanksgiving supplies' },
  { id: 't74', date: '2026-11-24', merchant: 'Taco Truck', category: 'dining', amount: 22, note: 'Lunch, Sofia’s choice' },
  { id: 't75', date: '2026-11-25', merchant: 'Shell Station', category: 'transport', amount: 26, note: 'Fuel' },
  { id: 't76', date: '2026-11-22', merchant: 'HealthPlus Pharmacy', category: 'health', amount: 19, note: 'Plasters and cough syrup' },
  { id: 't77', date: '2026-11-19', merchant: 'Paper & Pine', category: 'entertainment', amount: 28, note: 'Board game for family night' },
  { id: 't78', date: '2026-11-20', merchant: 'Main St Barbers', category: 'personal', amount: 30, note: 'Haircut, Maya' },
  { id: 't79', date: '2026-11-18', merchant: 'Office Depot', category: 'misc', amount: 15, note: 'Printer paper' },
  { id: 't80', date: '2026-11-22', merchant: 'Farmers Market', category: 'groceries', amount: 32, note: 'Sunday market' },
  { id: 't81', date: '2026-11-03', merchant: 'Cafe Luna', category: 'dining', amount: 9, note: 'Morning coffee' },
  { id: 't82', date: '2026-11-06', merchant: 'Metro Transit', category: 'transport', amount: 12, note: 'Bus fare top-up' },
  { id: 't83', date: '2026-11-08', merchant: 'Book Nook', category: 'entertainment', amount: 14, note: 'Bedtime stories, Sofia' },
  { id: 't84', date: '2026-11-13', merchant: 'Corner Market', category: 'groceries', amount: 18, note: 'Snacks for the weekend' },
  { id: 't85', date: '2026-11-16', merchant: 'Cafe Luna', category: 'dining', amount: 8, note: 'Morning coffee' },
  { id: 't86', date: '2026-11-17', merchant: 'City Parking', category: 'transport', amount: 6, note: 'Library parking' },
  { id: 't87', date: '2026-11-21', merchant: 'Kids Kicks', category: 'clothing', amount: 16, note: 'Winter socks, Sofia' },
  { id: 't88', date: '2026-11-25', merchant: 'Paper & Pine', category: 'misc', amount: 9, note: 'Wrapping paper' },
  { id: 't89', date: '2026-11-26', merchant: 'Book Nook', category: 'entertainment', amount: 18, note: 'A novel for Maya' },
  { id: 't90', date: '2026-11-26', merchant: 'Shell Station', category: 'transport', amount: 24, note: 'Fuel' },
  { id: 't91', date: '2026-11-07', merchant: 'Corner Market', category: 'groceries', amount: 11, note: 'Milk and bread' },
  { id: 't92', date: '2026-11-14', merchant: 'Cineplex', category: 'entertainment', amount: 12, note: 'Saturday matinee' },
];

// Recurring bills. "dueDay" is the day of the month; "lastPaid" is the
// November payment; "nextDue" is the next charge after 26 November 2026.
// Every bill's November payment is a transaction above.
// Monthly recurring total: 3,430.
export const BILLS = [
  { id: 'b1', name: 'Rent — Maple Court Apartments', amount: 1650, dueDay: 1, lastPaid: '2026-11-01', nextDue: '2026-12-01', auto: true },
  { id: 'b2', name: 'Little Oaks Daycare', amount: 880, dueDay: 1, lastPaid: '2026-11-01', nextDue: '2026-12-01', auto: true },
  { id: 'b3', name: 'StreamFlix', amount: 15, dueDay: 1, lastPaid: '2026-11-01', nextDue: '2026-12-01', auto: true },
  { id: 'b4', name: 'FitLife Gym', amount: 45, dueDay: 2, lastPaid: '2026-11-02', nextDue: '2026-12-02', auto: true },
  { id: 'b5', name: "SafeHome — renter's insurance", amount: 42, dueDay: 3, lastPaid: '2026-11-03', nextDue: '2026-12-03', auto: true },
  { id: 'b6', name: 'Car loan — Riverton Auto Finance', amount: 185, dueDay: 3, lastPaid: '2026-11-03', nextDue: '2026-12-03', auto: true },
  { id: 'b7', name: 'SafeDrive Auto insurance', amount: 148, dueDay: 5, lastPaid: '2026-11-05', nextDue: '2026-12-05', auto: true },
  { id: 'b8', name: 'City Power & Light', amount: 96, dueDay: 8, lastPaid: '2026-11-08', nextDue: '2026-12-08', auto: false },
  { id: 'b9', name: 'Riverton Water Dept', amount: 54, dueDay: 10, lastPaid: '2026-11-10', nextDue: '2026-12-10', auto: false },
  { id: 'b10', name: 'NorthLink Broadband', amount: 65, dueDay: 15, lastPaid: '2026-11-15', nextDue: '2026-12-15', auto: true },
  { id: 'b11', name: 'Credit card — Rivera Family Bank', amount: 55, dueDay: 17, lastPaid: '2026-11-17', nextDue: '2026-12-17', auto: false },
  { id: 'b12', name: 'BlueMobile — two lines', amount: 78, dueDay: 20, lastPaid: '2026-11-20', nextDue: '2026-12-20', auto: false },
  { id: 'b13', name: "Sofia's swimming lessons — Riverton Pool", amount: 40, dueDay: 10, lastPaid: '2026-11-10', nextDue: '2026-12-10', auto: false },
  { id: 'b14', name: "School lunch program — Riverton Schools", amount: 65, dueDay: 5, lastPaid: '2026-11-05', nextDue: '2026-12-05', auto: true },
  { id: 'b15', name: 'CloudBox Family — photo storage', amount: 12, dueDay: 12, lastPaid: '2026-11-12', nextDue: '2026-12-12', auto: true },
];

// Savings goals. Monthly contributions add to 1,200, matching the
// November savings transfer. Total saved across goals: 24,005
// toward 71,200 of targets.
export const GOALS = [
  { id: 'g1', name: 'Emergency fund', target: 12000, saved: 8870, monthly: 420, note: 'Six months of essential spending' },
  { id: 'g2', name: 'Family vacation — July 2027', target: 3000, saved: 1455, monthly: 180, note: 'A week by the coast' },
  { id: 'g3', name: 'New car fund', target: 9500, saved: 2540, monthly: 240, note: 'Replace the 2014 hatchback' },
  { id: 'g4', name: 'Home deposit', target: 25000, saved: 6950, monthly: 150, note: 'Saving toward a first house' },
  { id: 'g5', name: 'Christmas fund', target: 600, saved: 480, monthly: 60, note: 'Gifts and the tree, no January debt' },
  { id: 'g6', name: "Sofia's college fund", target: 20000, saved: 3180, monthly: 80, note: 'Started the month she was born' },
  { id: 'g7', name: 'New sofa fund', target: 800, saved: 350, monthly: 40, note: 'Replace the sagging hand-me-down' },
  { id: 'g8', name: "Sofia's birthday fund", target: 300, saved: 180, monthly: 30, note: 'Her eighth birthday, in March' },
];

// Debts the household is paying down. The planner works these out live:
// each debt at its own payment, and what an extra monthly payment does
// to all of them together (highest APR first).
export const DEBTS = [
  { id: 'd1', name: 'Car loan — Riverton Auto Finance', balance: 4800, apr: 6.9, payment: 185, note: '2019 hatchback, payment 9 of 36' },
  { id: 'd2', name: 'Credit card — Rivera Family Bank', balance: 1240, apr: 21.9, payment: 55, note: 'Usually cleared in full; November carried a balance' },
  { id: 'd3', name: 'Store card — HomeStore', balance: 320, apr: 18.9, payment: 25, note: 'Furniture, bought on the store card in October' },
];

// Twenty-four months of history. Every row balances: income − spending = saved.
// The reports compare the last twelve months with the twelve before them.
export const HISTORY = [
  { month: 'Dec 2024', income: 7100, spending: 6160, saved: 940 },
  { month: 'Jan 2025', income: 7100, spending: 6240, saved: 860 },
  { month: 'Feb 2025', income: 7100, spending: 5890, saved: 1210 },
  { month: 'Mar 2025', income: 7100, spending: 6460, saved: 640 },
  { month: 'Apr 2025', income: 7100, spending: 5980, saved: 1120 },
  { month: 'May 2025', income: 7100, spending: 6150, saved: 950 },
  { month: 'Jun 2025', income: 7100, spending: 6190, saved: 910 },
  { month: 'Jul 2025', income: 7450, spending: 6230, saved: 1220 },
  { month: 'Aug 2025', income: 7100, spending: 5960, saved: 1140 },
  { month: 'Sep 2025', income: 7100, spending: 6280, saved: 820 },
  { month: 'Oct 2025', income: 7100, spending: 5890, saved: 1210 },
  { month: 'Nov 2025', income: 7100, spending: 6270, saved: 830 },
  { month: 'Dec 2025', income: 7100, spending: 6050, saved: 1050 },
  { month: 'Jan 2026', income: 7100, spending: 6180, saved: 920 },
  { month: 'Feb 2026', income: 7100, spending: 5920, saved: 1180 },
  { month: 'Mar 2026', income: 7100, spending: 6340, saved: 760 },
  { month: 'Apr 2026', income: 7100, spending: 6090, saved: 1010 },
  { month: 'May 2026', income: 7100, spending: 6230, saved: 870 },
  { month: 'Jun 2026', income: 7100, spending: 5980, saved: 1120 },
  { month: 'Jul 2026', income: 7100, spending: 6240, saved: 860 },
  { month: 'Aug 2026', income: 7450, spending: 6120, saved: 1330 },
  { month: 'Sep 2026', income: 7100, spending: 5870, saved: 1230 },
  { month: 'Oct 2026', income: 7100, spending: 6310, saved: 790 },
  { month: 'Nov 2026', income: 7900, spending: 7080, saved: 820 },
];

export function totalIncome() {
  return INCOME.reduce((sum, row) => sum + row.amount, 0);
}

export function totalSpent(transactions) {
  return transactions.reduce((sum, row) => sum + row.amount, 0);
}

export function spentByCategory(transactions) {
  const totals = {};
  for (const category of CATEGORIES) totals[category.id] = 0;
  for (const row of transactions) {
    if (totals[row.category] === undefined) totals[row.category] = 0;
    totals[row.category] += row.amount;
  }
  return totals;
}

export function categoryById(id) {
  return CATEGORIES.find((category) => category.id === id) || { id, label: id, budget: 0, color: '#6b7280' };
}

// Payoff simulation: month by month, interest first, then payments.
// The household's monthly debt budget is every minimum payment plus any
// extra, and it is spent highest-APR first: each open debt gets its
// minimum, then whatever is left attacks the highest-APR balance. When a
// debt clears, its minimum rolls into the next one automatically.
// Returns { months, totalPaid, interest }.
export function payoffPlan(debts, extraPerMonth) {
  const live = debts.map((d) => ({ ...d, balance: d.balance }));
  const budget = debts.reduce((sum, d) => sum + d.payment, 0) + (extraPerMonth || 0);
  let months = 0;
  let totalPaid = 0;
  while (live.some((d) => d.balance > 0.005) && months < 1200) {
    months += 1;
    let monthSpend = budget;
    for (const d of live) {
      if (d.balance > 0) d.balance += (d.balance * d.apr) / 100 / 12;
    }
    // Minimums first, so no debt is ever missed.
    for (const d of live) {
      if (d.balance <= 0 || monthSpend <= 0) continue;
      const pay = Math.min(d.payment, d.balance, monthSpend);
      d.balance -= pay;
      totalPaid += pay;
      monthSpend -= pay;
    }
    // Whatever budget is left attacks the highest-APR open balance.
    for (const d of [...live].sort((a, b) => b.apr - a.apr)) {
      if (monthSpend <= 0) break;
      if (d.balance <= 0) continue;
      const pay = Math.min(monthSpend, d.balance);
      d.balance -= pay;
      totalPaid += pay;
      monthSpend -= pay;
    }
  }
  const principal = debts.reduce((sum, d) => sum + d.balance, 0);
  return { months, totalPaid: Math.round(totalPaid), interest: Math.round(totalPaid - principal) };
}

export function singlePayoff(debt) {
  return payoffPlan([debt], 0);
}
