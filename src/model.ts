export type Kind = "income" | "expense" | "refund" | "transfer";
export type Table =
  | "transactions"
  | "accounts"
  | "budgets"
  | "goals"
  | "subscriptions"
  | "bills"
  | "categories";
export interface RecordItem {
  id: string;
  user_id?: string;
  name: string;
  amount?: number;
  date?: string;
  type?: Kind;
  category?: string;
  subcategory?: string;
  method?: string;
  account_id?: string;
  destination_id?: string;
  notes?: string;
  receipt?: string;
  occurrence_key?: string;
  recurring?: boolean;
  frequency?: string;
  next_date?: string;
  status?: string;
  target?: number;
  saved?: number;
  icon?: string;
  start_date?: string;
  end_date?: string;
  rollover?: boolean;
  opening_balance?: number;
  reminder_date?: string;
  created_at?: string;
}
export type Data = Record<Table, RecordItem[]>;
export const tables: Table[] = [
  "accounts",
  "categories",
  "transactions",
  "budgets",
  "goals",
  "subscriptions",
  "bills",
];
export const categories = [
  "Food & Dining",
  "Groceries",
  "Shopping",
  "Transportation",
  "Rent",
  "Utilities",
  "Healthcare",
  "Entertainment",
  "Education",
  "Travel",
  "Personal Care",
  "EMI / Loans",
  "Subscriptions",
  "Investments",
  "Insurance",
  "Gifts",
  "Other",
];
export const incomeCategories = [
  "Salary",
  "Freelance",
  "Business",
  "Investments",
  "Interest",
  "Cashback",
  "Gifts",
  "Other",
];
export const methods = [
  "UPI",
  "Cash",
  "Debit Card",
  "Credit Card",
  "Bank Transfer",
  "Net Banking",
  "Wallet",
  "Other",
];
export const emptyData = (): Data => ({
  accounts: [],
  categories: [],
  transactions: [],
  budgets: [],
  goals: [],
  subscriptions: [],
  bills: [],
});
export const today = () =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
export const money = (n: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  }).format(n);
export const dateLabel = (s?: string) =>
  s
    ? new Date(s + "T12:00:00").toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "—";
export const paise = (n: number) => Math.round(n * 100);
export const sum = (
  rows: RecordItem[],
  key: "amount" | "saved" | "opening_balance" = "amount",
) => rows.reduce((n, r) => n + paise(r[key] || 0), 0) / 100;
export function totals(rows: RecordItem[]) {
  const income = sum(rows.filter((r) => r.type === "income"));
  const expenses =
    (paise(sum(rows.filter((r) => r.type === "expense"))) -
      paise(sum(rows.filter((r) => r.type === "refund")))) /
    100;
  const savings = (paise(income) - paise(expenses)) / 100;
  return {
    income,
    expenses,
    savings,
    rate: income ? (savings / income) * 100 : 0,
  };
}
export function rangeFor(period: string, now = today()): [string, string] {
  const d = new Date(now + "T12:00:00");
  const y = d.getFullYear(),
    m = d.getMonth();
  const iso = (v: Date) =>
    `${v.getFullYear()}-${String(v.getMonth() + 1).padStart(2, "0")}-${String(v.getDate()).padStart(2, "0")}`;
  if (period === "Today") return [now, now];
  if (period === "This week") {
    const s = new Date(d);
    s.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    return [iso(s), now];
  }
  if (period === "Last month")
    return [iso(new Date(y, m - 1, 1)), iso(new Date(y, m, 0))];
  if (period === "This year") return [`${y}-01-01`, `${y}-12-31`];
  return [iso(new Date(y, m, 1)), iso(new Date(y, m + 1, 0))];
}
export const inRange = (rows: RecordItem[], start: string, end: string) =>
  rows.filter((r) => r.date && r.date >= start && r.date <= end);
export function spending(rows: RecordItem[], category?: string) {
  return totals(rows.filter((r) => !category || r.category === category))
    .expenses;
}
export function balance(a: RecordItem, rows: RecordItem[]) {
  return (
    rows.reduce(
      (n, r) => {
        const amount = paise(r.amount || 0);
        if (r.account_id === a.id)
          n += r.type === "income" || r.type === "refund" ? amount : -amount;
        if (r.type === "transfer" && r.destination_id === a.id) n += amount;
        return n;
      },
      paise(a.opening_balance || 0),
    ) / 100
  );
}
export function budgetUsage(b: RecordItem, rows: RecordItem[]) {
  const [s, e] = rangeFor("This month");
  const start = b.start_date || s,
    end = b.end_date || e;
  const used = spending(
    inRange(rows, start, end),
    b.category === "Overall" ? undefined : b.category,
  );
  let carried = 0;
  if (b.rollover) {
    const before = new Date(start + "T12:00:00");
    before.setDate(before.getDate() - 1);
    const last = before.toISOString().slice(0, 10);
    const duration =
      Math.round(
        (new Date(end).getTime() - new Date(start).getTime()) / 86400000,
      ) + 1;
    before.setDate(before.getDate() - duration + 1);
    carried = Math.max(
      0,
      (b.amount || 0) -
        spending(
          inRange(rows, before.toISOString().slice(0, 10), last),
          b.category === "Overall" ? undefined : b.category,
        ),
    );
  }
  return {
    used,
    limit: (b.amount || 0) + carried,
    remaining: (paise(b.amount || 0) + paise(carried) - paise(used)) / 100,
    carried,
  };
}
export function nextDate(s: string, frequency = "Monthly") {
  const d = new Date(s + "T12:00:00");
  if (frequency === "Daily") d.setDate(d.getDate() + 1);
  else if (frequency === "Weekly") d.setDate(d.getDate() + 7);
  else {
    const day = d.getDate();
    d.setDate(1);
    d.setMonth(d.getMonth() + (frequency === "Yearly" ? 12 : 1));
    const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
    d.setDate(Math.min(day, last));
  }
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
export function demoData(): Data {
  const data = emptyData();
  const [start] = rangeFor("This month");
  const day = (n: number) => start.slice(0, 8) + String(n).padStart(2, "0");
  data.accounts = [
    { id: "a1", name: "HDFC Savings", opening_balance: 42500 },
    { id: "a2", name: "Everyday wallet", opening_balance: 3500 },
  ];
  const tx: (string | number)[][] = [
    ["Monthly salary", 85000, "Salary", "income", 1],
    ["Freelance design", 18000, "Freelance", "income", 2],
    ["Apartment rent", 18000, "Rent", "expense", 1],
    ["Weekly groceries", 2450, "Groceries", "expense", 2],
    ["Blue Tokai Coffee", 420, "Food & Dining", "expense", 3],
    ["Amazon India", 3299, "Shopping", "expense", 3],
    ["Uber ride", 285, "Transportation", "expense", 4],
    ["Fresh produce", 860, "Groceries", "expense", 4],
    ["Dinner with friends", 1850, "Food & Dining", "expense", 5],
    ["Internet recharge", 999, "Utilities", "expense", 5],
  ];
  data.transactions = tx.map(([name, amount, category, type, n], i) => ({
    id: "t" + i,
    name: String(name),
    amount: Number(amount),
    category: String(category),
    type: type as Kind,
    date: day(Number(n)),
    method: i === 0 ? "Bank Transfer" : "UPI",
    account_id: "a1",
  }));
  const previous = new Date(start + "T12:00:00");
  previous.setMonth(previous.getMonth() - 1);
  const prev = previous.toISOString().slice(0, 7);
  data.transactions.push(
    ...[1, 6, 12, 18, 24].flatMap((n, i) => [
      {
        id: "p" + i,
        name: "Previous month expense",
        amount: 3600 + i * 510,
        type: "expense" as Kind,
        category: categories[i],
        date: prev + "-" + String(n).padStart(2, "0"),
        account_id: "a1",
        method: "UPI",
      },
      {
        id: "pi" + i,
        name: "Previous month income",
        amount: 17000,
        type: "income" as Kind,
        category: "Salary",
        date: prev + "-" + String(n).padStart(2, "0"),
        account_id: "a1",
        method: "Bank Transfer",
      },
    ]),
  );
  data.budgets = [
    { id: "b0", name: "Monthly spending", category: "Overall", amount: 45000 },
    {
      id: "b1",
      name: "Food & Dining",
      category: "Food & Dining",
      amount: 8000,
    },
    { id: "b2", name: "Shopping", category: "Shopping", amount: 6000 },
    { id: "b3", name: "Groceries", category: "Groceries", amount: 5000 },
  ];
  data.goals = [
    {
      id: "g1",
      name: "Japan, here I come",
      target: 180000,
      saved: 72000,
      date: day(28),
      icon: "✈",
      notes: "A little closer to the adventure.",
    },
    {
      id: "g2",
      name: "Emergency fund",
      target: 300000,
      saved: 186000,
      date: String(Number(start.slice(0, 4)) + 1) + "-06-30",
      icon: "◈",
      notes: "Peace of mind, one step at a time.",
    },
  ];
  data.subscriptions = [
    {
      id: "s1",
      name: "Netflix",
      amount: 649,
      frequency: "Monthly",
      next_date: day(12),
      category: "Subscriptions",
      method: "Credit Card",
      account_id: "a1",
      status: "Active",
    },
    {
      id: "s2",
      name: "Spotify",
      amount: 119,
      frequency: "Monthly",
      next_date: day(18),
      category: "Subscriptions",
      method: "UPI",
      account_id: "a1",
      status: "Active",
    },
  ];
  data.bills = [
    {
      id: "bill1",
      name: "Electricity",
      amount: 1840,
      date: day(15),
      category: "Utilities",
      status: "Pending",
      account_id: "a1",
      method: "UPI",
    },
    {
      id: "bill2",
      name: "Broadband",
      amount: 999,
      date: day(20),
      category: "Utilities",
      status: "Pending",
      account_id: "a1",
      method: "UPI",
    },
  ];
  return data;
}
