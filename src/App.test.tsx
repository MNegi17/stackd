import { describe, it, expect, vi } from "vitest";
import { renderToString } from "react-dom/server";
import App from "./App";
import { configured } from "./data";
vi.stubGlobal("navigator", { onLine: true });
describe("application page rendering", () => {
  for (const page of [
    "Overview",
    "Transactions",
    "Income",
    "Budgets",
    "Analytics",
    "Goals",
    "Subscriptions",
    "Bills & reminders",
    "Accounts",
    "stackd AI",
    "Settings",
  ]) {
    it(`renders ${page} with a clearly labeled demo and usable navigation`, () => {
      const html = renderToString(<App initialPage={page} initialView="app" />);
      expect(html).toContain("Demo workspace");
      expect(html).toContain(
        configured ? "Sign in to save your data" : "Connect your workspace",
      );
      expect(html).toContain('class="quick-add"');
      expect(html).not.toContain("NaN");
      expect(html).not.toContain("undefined");
    });
  }
});
