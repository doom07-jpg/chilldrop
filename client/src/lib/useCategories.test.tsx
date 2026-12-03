import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const get = vi.hoisted(() => vi.fn());

vi.mock("./api", () => ({
  api: { get },
  apiError: (error: unknown) => ({ message: error instanceof Error ? error.message : "API error" }),
}));

const category = {
  id: "c1",
  slug: "ice-bags",
  name: "Ice Bags",
  description: "",
  imageUrl: null,
  sortOrder: 0,
  icon: null,
  isActive: true,
  productCount: 3,
};

describe("useCategories", () => {
  beforeEach(() => {
    vi.resetModules();
    localStorage.clear();
    get.mockReset();
  });

  it("shows a saved list immediately and shares one refresh across consumers", async () => {
    localStorage.setItem("chilldrop:categories:v1", JSON.stringify({
      categories: [category],
      cachedAt: Date.now() - 10 * 60 * 1000,
    }));
    let resolveRequest!: (response: { data: { categories: typeof category[] } }) => void;
    get.mockImplementation(() => new Promise((resolve) => { resolveRequest = resolve; }));
    const { useCategories } = await import("./useCategories");
    const { result } = renderHook(() => [useCategories(), useCategories()]);

    expect(result.current[0].data).toEqual([category]);
    expect(result.current[0].loading).toBe(false);
    expect(get).toHaveBeenCalledTimes(1);

    await act(async () => resolveRequest({ data: { categories: [{ ...category, name: "Updated ice" }] } }));
    await waitFor(() => expect(result.current[0].data?.[0].name).toBe("Updated ice"));
    expect(result.current[1].data?.[0].name).toBe("Updated ice");
  });

  it("keeps saved categories visible and exposes a refresh error when the API is unavailable", async () => {
    localStorage.setItem("chilldrop:categories:v1", JSON.stringify({
      categories: [category],
      cachedAt: Date.now() - 10 * 60 * 1000,
    }));
    get.mockRejectedValue(new Error("API unavailable"));
    const { useCategories } = await import("./useCategories");
    const { result } = renderHook(() => useCategories());

    expect(result.current.data).toEqual([category]);
    await waitFor(() => expect(result.current.error).toBe("API unavailable"));
    expect(result.current.data).toEqual([category]);
  });
});
