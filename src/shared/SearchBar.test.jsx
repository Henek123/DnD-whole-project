import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import SearchBar from "./SearchBar";

test("normalizes searches, clears them, and reports the selected sort", () => {
  const onSearch = vi.fn();
  const onSortChange = vi.fn();
  render(
    <SearchBar
      label="Search monsters"
      placeholder="Search monsters"
      itemName="monsters"
      count={2}
      onSearch={onSearch}
      sortOption="name-asc"
      onSortChange={onSortChange}
      sortOptions={[
        { value: "name-asc", label: "Name" },
        { value: "cr-asc", label: "CR" },
      ]}
    />,
  );

  fireEvent.change(screen.getByRole("textbox", { name: "Search monsters" }), {
    target: { value: "  DRAGON  " },
  });
  expect(onSearch).toHaveBeenLastCalledWith("dragon");
  expect(screen.getByText("Found 2 monsters")).toBeInTheDocument();
  fireEvent.change(screen.getByRole("combobox", { name: "Sort by:" }), {
    target: { value: "cr-asc" },
  });
  expect(onSortChange).toHaveBeenCalledWith("cr-asc");
  fireEvent.click(screen.getByRole("button", { name: "Clear search" }));
  expect(onSearch).toHaveBeenLastCalledWith("");
  expect(screen.getByText("Showing 2 monsters")).toBeInTheDocument();
});
