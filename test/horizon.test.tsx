import { it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { StationRow } from "@/components/directory";
import { vi } from "vitest";
it("toggles favorites without starting playback", async () => {
  const user = userEvent.setup();
  const item = {
    id: "f34ae431-42cd-4ef1-8a24-f4eca8a70cc1",
    name: "WNYC",
    location: "NY",
    frequency: 93.9,
  };
  const save = vi.fn(),
    pick = vi.fn();
  render(
    <ul>
      <StationRow item={item} detail="NY" controls={{ favorites: [], save, pick }} />
    </ul>,
  );
  await user.click(screen.getByRole("button", { name: "Favorita WNYC" }));
  expect(save).toHaveBeenCalledWith(item);
  expect(pick).not.toHaveBeenCalled();
});
