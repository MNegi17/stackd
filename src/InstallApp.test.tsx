// @vitest-environment jsdom
import { afterEach, describe, it, expect, vi } from "vitest";
import {
  cleanup,
  render,
  screen,
  fireEvent,
  act,
} from "@testing-library/react";
import InstallApp from "./InstallApp";
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
describe("phone install", () => {
  it("offers the versioned Android APK as a real file download", () => {
    render(<InstallApp />);
    const link=screen.getByRole('link',{name:'Download APK · v0.2'});
    expect(link.getAttribute('href')).toBe('/downloads/stackd-v0.2.apk');
    expect(link.getAttribute('download')).toBe('stackd-v0.2.apk');
  });
  it("shows manual instructions when the browser has no install prompt", () => {
    render(<InstallApp />);
    fireEvent.click(
      screen.getByRole("button", { name: "Install web app instead" }),
    );
    expect(screen.getByText("iPhone · Safari").closest("details")?.open).toBe(
      true,
    );
    expect(screen.getByText("Android · Chrome")).toBeTruthy();
  });
  it("requests installation and only confirms installed after the browser event", async () => {
    render(<InstallApp />);
    const event = new Event("beforeinstallprompt", { cancelable: true });
    const prompt = vi.fn().mockResolvedValue(undefined);
    Object.assign(event, {
      prompt,
      userChoice: Promise.resolve({ outcome: "accepted" }),
    });
    act(() => window.dispatchEvent(event));
    expect(event.defaultPrevented).toBe(true);
    fireEvent.click(
      screen.getByRole("button", { name: "Install web app instead" }),
    );
    expect(await screen.findByRole("status")).toHaveProperty(
      "textContent",
      "Installation requested. Follow your browser to finish.",
    );
    expect(prompt).toHaveBeenCalledOnce();
    act(() => window.dispatchEvent(new Event("appinstalled")));
    expect(
      (
        screen.getByRole("button", {
          name: "App installed",
        }) as HTMLButtonElement
      ).disabled,
    ).toBe(true);
  });
  it("handles a dismissed prompt without claiming installation", async () => {
    render(<InstallApp />);
    const event = new Event("beforeinstallprompt", { cancelable: true });
    Object.assign(event, {
      prompt: vi.fn().mockResolvedValue(undefined),
      userChoice: Promise.resolve({ outcome: "dismissed" }),
    });
    act(() => window.dispatchEvent(event));
    fireEvent.click(
      screen.getByRole("button", { name: "Install web app instead" }),
    );
    expect((await screen.findByRole("status")).textContent).toContain(
      "No rush",
    );
    expect(screen.queryByRole("button", { name: "App installed" })).toBeNull();
  });
});
