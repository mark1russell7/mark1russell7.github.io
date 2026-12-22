import { afterEach, describe, expect, test } from "vitest";
import { sites } from "./content.ts";
import { followRoute, type Route, routeOf } from "./route.ts";

/** The listeners of `hashchange` and the hash of a false window. */
interface FalseWindow {
  hash: string;
  listeners: Set<() => void>;
}

/** This function puts a false address and false event functions on the global object, and gives the false window. */
function falseWindow(hash: string): FalseWindow {
  const window: FalseWindow = { hash, listeners: new Set() };
  Object.assign(globalThis, {
    location: {
      get hash() {
        return window.hash;
      },
    },
    addEventListener: (type: string, listener: () => void) => type === "hashchange" && window.listeners.add(listener),
    removeEventListener: (type: string, listener: () => void) => type === "hashchange" && window.listeners.delete(listener),
  });
  return window;
}

/** This function does what a second link to the page in the same tab does: it changes the hash, and the browser sends the event. */
function link(window: FalseWindow, hash: string): void {
  window.hash = hash;
  for (const listener of [...window.listeners]) listener();
}

afterEach(() => {
  for (const name of ["location", "addEventListener", "removeEventListener"]) Reflect.deleteProperty(globalThis, name);
});

describe("routeOf", () => {
  const site = sites[0]?.id ?? "";

  test("a hash that names no view gives the pond", () => {
    expect(routeOf("")).toEqual({ concept: "pond", open: null });
    expect(routeOf("nothing")).toEqual({ concept: "pond", open: null });
  });

  test("a view and a site open the panel of the site in that view", () => {
    expect(routeOf(`river/${site}`)).toEqual({ concept: "river", open: site });
  });

  test("a name that is not a site opens no panel", () => {
    expect(routeOf("board/not-a-site")).toEqual({ concept: "board", open: null });
  });
});

describe("followRoute", () => {
  test("it gives the route of the hash at its start", () => {
    falseWindow("#board");
    const seen: Route[] = [];
    followRoute((route) => seen.push(route));
    expect(seen).toEqual([{ concept: "board", open: null }]);
  });

  test("a second link in the same tab changes the view", () => {
    const window = falseWindow("#pond");
    const seen: Route[] = [];
    followRoute((route) => seen.push(route));
    link(window, "#river");
    link(window, `#board/${sites[0]?.id ?? ""}`);
    expect(seen.map((route) => route.concept)).toEqual(["pond", "river", "board"]);
    expect(seen.at(-1)?.open).toBe(sites[0]?.id ?? null);
  });

  test("the stop function ends the calls", () => {
    const window = falseWindow("#pond");
    const seen: Route[] = [];
    const stop = followRoute((route) => seen.push(route));
    stop();
    link(window, "#river");
    expect(seen).toHaveLength(1);
    expect(window.listeners.size).toBe(0);
  });
});
