// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import Landing from "./Landing";
import App from "./App";

const api = vi.hoisted(() => ({
  signInWithPassword: vi.fn(),
  signUp: vi.fn(),
  resetPasswordForEmail: vi.fn(),
}));
vi.mock("./data", () => ({
  configured: true,
  supabase: {
    auth: {
      ...api,
      onAuthStateChange: () => ({
        data: { subscription: { unsubscribe: vi.fn() } },
      }),
    },
  },
  readData: vi.fn(),
  saveRecord: vi.fn(),
  deleteRecords: vi.fn(),
  rpc: vi.fn(),
}));
vi.mock("recharts", async () => {
  const actual = await vi.importActual<typeof import("recharts")>("recharts");
  return { ...actual, ResponsiveContainer: () => null };
});
beforeEach(() => {
  localStorage.clear();
  window.history.replaceState({}, "", "/");
  window.scrollTo = vi.fn();
  vi.clearAllMocks();
  Object.defineProperty(HTMLDialogElement.prototype, "showModal", {
    configurable: true,
    value() {
      this.setAttribute("open", "");
    },
  });
});
afterEach(cleanup);
describe("stackd public experience", () => {
  it("marks empty fields and keeps transaction save slider-only", () => {
    render(<App initialView="app"/>);
    expect(screen.queryByRole('button',{name:'Daily auto-entry'})).toBeNull();
    fireEvent.click(screen.getByRole('button',{name:'Add transaction'}));
    const dialog=screen.getByRole('dialog');fireEvent.click(within(dialog).getByRole('button',{name:'expense'}));
    expect(within(dialog).queryByRole('button',{name:'Cancel'})).toBeNull();
    expect(within(dialog).queryByRole('button',{name:'Add transaction'})).toBeNull();
    const slider=within(dialog).getByRole('slider');fireEvent.change(slider,{target:{value:'100'}});fireEvent.pointerUp(slider);
    const field=within(dialog).getByLabelText('Merchant / description');expect(field.getAttribute('aria-invalid')).toBe('true');
    expect(within(dialog).getByLabelText(/^Amount/).getAttribute('aria-invalid')).toBe('true');
    expect(field.classList.contains('sk-field-shake')).toBe(true);
    fireEvent.input(field,{target:{value:'Lunch'}});expect(field.hasAttribute('aria-invalid')).toBe(false);
  });
  it("logs an expense through the drag control and celebrates only after saving", async () => {
    render(<App initialView="app" />);
    fireEvent.click(screen.getByRole("button", { name: "Add transaction" }));
    const dialog = screen.getByRole("dialog");
    expect(
      within(dialog).queryByLabelText("Merchant / description"),
    ).toBeNull();
    expect(
      within(dialog).getAllByRole("button", {
        name: /^(expense|income|refund|transfer)$/,
      }),
    ).toHaveLength(4);
    fireEvent.click(within(dialog).getByRole("button", { name: "expense" }));
    expect(dialog.querySelector('input[type="file"]')).toBeNull();
    fireEvent.change(within(dialog).getByLabelText("Merchant / description"), {
      target: { value: "Coffee with friends" },
    });
    fireEvent.change(within(dialog).getByLabelText("Amount (₹)"), {
      target: { value: "240" },
    });
    const slider = within(dialog).getByRole("slider", {
      name: "Slide to stack it",
    });
    fireEvent.change(slider, { target: { value: "100" } });
    fireEvent.pointerUp(slider);
    expect((await screen.findByRole("status")).textContent).toContain(
      "₹240 recorded",
    );
    expect(screen.getByRole("status").textContent).toContain("temporary demo");
  });
  it("changes and remembers the theme from Settings only", () => {
    render(<App initialView="app" initialPage="Settings" />);
    expect(screen.queryByRole("button", { name: "Toggle theme" })).toBeNull();
    const group = screen.getByRole("group", { name: "App theme" });
    fireEvent.click(within(group).getByRole("button", { name: "After dark" }));
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(localStorage.getItem("stackd-theme")).toBe("dark");
    fireEvent.click(within(group).getByRole("button", { name: "Light" }));
    expect(document.documentElement.dataset.theme).toBe("light");
  });
  it("opens the landing page by default, and signup leads to its own form", () => {
    render(<App />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toContain(
      "Stack more.",
    );
    fireEvent.click(screen.getByRole("button", { name: "Get started" }));
    expect(window.location.pathname).toBe("/signup");
    expect(
      screen.getByRole("heading", { name: "Start your next chapter" }),
    ).toBeTruthy();
    expect(screen.getByLabelText("Your name")).toBeTruthy();
    expect(screen.getByLabelText("Email address")).toBeTruthy();
  });
  it("supports direct login and signup URLs and switching between forms", () => {
    window.history.replaceState({}, "", "/login");
    render(<App />);
    expect(screen.getByRole("heading", { name: "Welcome back" })).toBeTruthy();
    fireEvent.click(
      screen.getByRole("button", { name: "New here? Create an account" }),
    );
    expect(window.location.pathname).toBe("/signup");
    expect(screen.getByLabelText("Your name")).toBeTruthy();
    fireEvent.click(
      screen.getByRole("button", { name: "Already have an account? Sign in" }),
    );
    expect(window.location.pathname).toBe("/login");
    expect(screen.queryByLabelText("Your name")).toBeNull();
  });
  it("makes the illustrated spending breakdown and savings scenario interactive", () => {
    render(<Landing onNavigate={vi.fn()} />);
    expect(screen.getAllByText("₹12,000").length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole("button", { name: "The big month" }));
    expect(screen.getByText("₹18,600")).toBeTruthy();
    const slider = screen.getByRole("slider", { name: "Shopping reduction" });
    fireEvent.change(slider, { target: { value: "30" } });
    expect(screen.getByText("₹2,220")).toBeTruthy();
    expect(
      screen.getByText("What if shopping was", { exact: false }).textContent,
    ).toContain("30%");
  });
  it("opens an explicitly labeled demo and supports the transfer form", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: /Try the demo/ }));
    expect(window.location.pathname).toBe("/demo");
    expect(screen.getByText(/Sample data, yours to explore/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Add transaction" }));
    const dialog = screen.getByRole("dialog");
    fireEvent.click(within(dialog).getByRole("button", { name: "transfer" }));
    expect(within(dialog).getByLabelText("From account")).toBeTruthy();
    expect(within(dialog).getByLabelText("To account")).toBeTruthy();
  });
  it("shows sign-in failures instead of admitting users to the app", async () => {
    api.signInWithPassword.mockResolvedValue({
      error: { message: "Invalid login credentials" },
    });
    render(<App initialView="login" />);
    fireEvent.change(screen.getByLabelText("Email address"), {
      target: { value: "test@example.com" },
    });
    fireEvent.change(
      screen.getByLabelText("Password (at least 12 characters)"),
      { target: { value: "test-password-123" } },
    );
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
    expect(await screen.findByRole("alert")).toHaveProperty(
      "textContent",
      "Invalid login credentials",
    );
    expect(screen.queryByText("Demo workspace")).toBeNull();
  });
  it("sends signup details to Supabase and moves to login after email confirmation notice", async () => {
    api.signUp.mockResolvedValue({ error: null });
    render(<App initialView="signup" />);
    fireEvent.change(screen.getByLabelText("Your name"), {
      target: { value: "Test User" },
    });
    fireEvent.change(screen.getByLabelText("Email address"), {
      target: { value: "test@example.com" },
    });
    fireEvent.change(
      screen.getByLabelText("Password (at least 12 characters)"),
      { target: { value: "test-password-123" } },
    );
    fireEvent.click(screen.getByRole("button", { name: "Create account" }));
    expect(
      await screen.findByRole("heading", { name: "Welcome back" }),
    ).toBeTruthy();
    expect(api.signUp).toHaveBeenCalledWith(
      expect.objectContaining({
        email: "test@example.com",
        options: expect.objectContaining({ data: { name: "Test User" } }),
      }),
    );
    expect(screen.getByRole("status").textContent).toContain(
      "Check your email",
    );
  });
  it("returns to the landing page from authentication", () => {
    render(<App initialView="login" />);
    fireEvent.click(screen.getByRole("button", { name: "Back to home" }));
    expect(window.location.pathname).toBe("/");
    expect(screen.getByRole("heading", { level: 1 }).textContent).toContain(
      "Stack more.",
    );
  });
});
