// @vitest-environment jsdom
import { afterEach, describe, it, expect, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import {
  SlideAction,
  SwipeDeck,
  ExpenseCelebration,
  expenseMessage,
} from "./Interactions";
afterEach(cleanup);
describe("stackd interactions", () => {
  it("only confirms a completed drag and resets after release", () => {
    const confirm = vi.fn();
    render(<SlideAction label="Slide to stack it" onConfirm={confirm} />);
    const slider = screen.getByRole("slider");
    fireEvent.change(slider, { target: { value: "60" } });
    fireEvent.pointerUp(slider);
    expect(confirm).not.toHaveBeenCalled();
    expect((slider as HTMLInputElement).value).toBe("0");
    fireEvent.change(slider, { target: { value: "98" } });
    fireEvent.pointerUp(slider);
    expect(confirm).toHaveBeenCalledTimes(1);
    expect((slider as HTMLInputElement).value).toBe("0");
  });
  it("allows keyboard progress and completion without accidental partial submission", () => {
    const confirm = vi.fn();
    render(<SlideAction label="Drag to try" onConfirm={confirm} />);
    const slider = screen.getByRole("slider");
    fireEvent.change(slider, { target: { value: "30" } });
    fireEvent.keyUp(slider, { key: "ArrowRight" });
    expect((slider as HTMLInputElement).value).toBe("30");
    expect(confirm).not.toHaveBeenCalled();
    fireEvent.change(slider, { target: { value: "100" } });
    fireEvent.keyUp(slider, { key: "End" });
    expect(confirm).toHaveBeenCalledTimes(1);
  });
  it("offers button and keyboard alternatives for swipe cards", () => {
    render(
      <SwipeDeck labels={["Budget", "Goals"]} label="Money cards">
        {[<h2 key="a">Budget view</h2>, <h2 key="b">Goal view</h2>]}
      </SwipeDeck>,
    );
    expect(screen.getByRole("heading", { name: "Budget view" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Next card" }));
    expect(screen.getByRole("heading", { name: "Goal view" })).toBeTruthy();
    expect(screen.queryByRole("heading", { name: "Budget view" })).toBeNull();
    fireEvent.keyDown(screen.getByLabelText(/Use left and right arrow keys/), {
      key: "ArrowLeft",
    });
    expect(screen.getByRole("heading", { name: "Budget view" })).toBeTruthy();
  });
  it("shows category-specific confirmation with honest demo status", () => {
    const close = vi.fn();
    render(
      <ExpenseCelebration
        message={expenseMessage("Shopping", 0)}
        amount="₹420"
        demo
        onClose={close}
      />,
    );
    expect(screen.getByRole("status").textContent).toContain("₹420 recorded");
    expect(screen.getByRole("status").textContent).toContain("temporary demo");
    expect(screen.getByRole("status").textContent).toContain("New thing");
    fireEvent.click(
      screen.getByRole("button", { name: "Dismiss expense confirmation" }),
    );
    expect(close).toHaveBeenCalledOnce();
  });
});
