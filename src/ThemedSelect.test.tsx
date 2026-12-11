// @vitest-environment jsdom
import { afterEach, describe, it, expect } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import ThemedSelect from "./ThemedSelect";
afterEach(cleanup);
describe("themed dropdown", () => {
  it("stores the selected option in the submitted form", () => {
    const { container } = render(
      <form>
        <ThemedSelect label="Payment method" name="method" defaultValue="UPI">
          <option>UPI</option>
          <option>Cash</option>
          <option>Card</option>
        </ThemedSelect>
      </form>,
    );
    fireEvent.click(screen.getByRole("combobox", { name: "Payment method" }));
    fireEvent.click(screen.getByRole("option", { name: "Cash" }));
    expect(new FormData(container.querySelector("form")!).get("method")).toBe(
      "Cash",
    );
    expect(screen.queryByRole("listbox")).toBeNull();
  });
  it("supports keyboard selection and Escape without changing the value", () => {
    render(
      <ThemedSelect label="Category" name="category">
        <option>Food</option>
        <option>Shopping</option>
      </ThemedSelect>,
    );
    const combo = screen.getByRole("combobox");
    fireEvent.keyDown(combo, { key: "ArrowDown" });
    fireEvent.keyDown(combo, { key: "Enter" });
    expect(combo.textContent).toContain("Shopping");
    fireEvent.click(combo);
    fireEvent.keyDown(combo, { key: "Home" });
    fireEvent.keyDown(combo, { key: "Escape" });
    expect(combo.textContent).toContain("Shopping");
    expect(screen.queryByRole("listbox")).toBeNull();
  });
});
