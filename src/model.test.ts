import { describe, it, expect } from "vitest";
import {
  totals,
  balance,
  budgetUsage,
  inRange,
  rangeFor,
  nextDate,
  money,
  sum,
  type RecordItem,
} from "./model";
const tx = (
  amount: number,
  type: RecordItem["type"] = "expense",
  extra: Partial<RecordItem> = {},
): RecordItem => ({
  id: crypto.randomUUID(),
  name: "Test",
  amount,
  type,
  date: "2026-12-05",
  account_id: "a",
  category: "Food & Dining",
  ...extra,
});
describe("financial calculations", () => {
  it("uses integer paise to avoid floating point accumulation", () => {
    expect(sum([tx(0.1), tx(0.2)])).toBe(0.3);
    expect(totals([tx(0.3, "income"), tx(0.1), tx(0.2)]).savings).toBe(0);
  });
  it("excludes transfers, including credit card repayments", () => {
    expect(totals([tx(1000, "income"), tx(300), tx(300, "transfer")])).toEqual({
      income: 1000,
      expenses: 300,
      savings: 700,
      rate: 70,
    });
  });
  it("refunds reduce category spending and increase account balance", () => {
    const rows = [tx(800), tx(200, "refund")];
    expect(totals(rows).expenses).toBe(600);
    expect(
      balance({ id: "a", name: "Bank", opening_balance: 1000 }, rows),
    ).toBe(400);
  });
  it("moves transfers between accounts with no net balance change", () => {
    const rows = [tx(250, "transfer", { destination_id: "b" })];
    expect(balance({ id: "a", name: "A", opening_balance: 1000 }, rows)).toBe(
      750,
    );
    expect(balance({ id: "b", name: "B" }, rows)).toBe(250);
  });
  it("handles zero income and negative net savings", () => {
    expect(totals([tx(400)])).toEqual({
      income: 0,
      expenses: 400,
      savings: -400,
      rate: 0,
    });
  });
  it("filters inclusively and excludes outside dates", () => {
    const rows = [
      tx(1, undefined, { date: "2026-11-30" }),
      tx(2, undefined, { date: "2026-12-01" }),
      tx(3, undefined, { date: "2026-12-31" }),
      tx(4, undefined, { date: "2027-01-01" }),
    ];
    expect(sum(inRange(rows, "2026-12-01", "2026-12-31"))).toBe(5);
  });
  it("computes year transitions and Monday-based week boundaries", () => {
    expect(rangeFor("Last month", "2026-01-10")).toEqual([
      "2025-12-01",
      "2025-12-31",
    ]);
    expect(rangeFor("This week", "2026-12-06")).toEqual([
      "2026-11-30",
      "2026-12-06",
    ]);
    expect(rangeFor("This month", "2028-02-13")).toEqual([
      "2028-02-01",
      "2028-02-29",
    ]);
  });
  it("clamps recurring end-of-month dates and leap years", () => {
    expect(nextDate("2026-01-31")).toBe("2026-02-28");
    expect(nextDate("2028-02-29", "Yearly")).toBe("2029-02-28");
    expect(nextDate("2026-12-28", "Weekly")).toBe("2027-01-04");
  });
  it("uses category and custom period for budget warnings", () => {
    const b = {
      id: "b",
      name: "Food",
      category: "Food & Dining",
      amount: 100,
      start_date: "2026-12-01",
      end_date: "2026-12-31",
    };
    expect(
      budgetUsage(b, [
        tx(120),
        tx(200, "expense", { category: "Rent" }),
        tx(30, "refund"),
      ]),
    ).toMatchObject({ used: 90, remaining: 10, limit: 100 });
  });
  it("carries only positive unused prior-period budget", () => {
    const b = {
      id: "b",
      name: "Food",
      category: "Food & Dining",
      amount: 100,
      start_date: "2026-12-01",
      end_date: "2026-12-31",
      rollover: true,
    };
    expect(
      budgetUsage(b, [tx(60, undefined, { date: "2026-11-15" }), tx(30)]),
    ).toMatchObject({ carried: 40, limit: 140, remaining: 110 });
  });
  it("formats Indian rupees with Indian digit grouping", () => {
    expect(money(125000)).toBe("₹1,25,000");
  });
});
