import { it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Horizon } from "@/components/horizon";
import { sampleCatalog } from "@/lib/sample";
it("toggles favorites without starting playback", async () => {
  const user = userEvent.setup();
  render(<Horizon catalog={sampleCatalog()} />);
  const button = screen.getByRole("button", { name: "Favorita Light FM" });
  await user.click(button);
  expect(button).toHaveAttribute("aria-pressed", "true");
  expect(screen.getByRole("button", { name: "Simular reproducción" })).toBeVisible();
  await user.click(button);
  expect(button).toHaveAttribute("aria-pressed", "false");
});
