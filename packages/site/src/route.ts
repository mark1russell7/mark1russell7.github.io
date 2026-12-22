import { followHash, hashText } from "@mark1russell7/site-pages/chrome";
import { type ConceptId, concepts } from "./concept.ts";
import { itemById } from "./content.ts";

/** The route of the page: the view of the pool, and the site that the panel shows, if any. */
export interface Route {
  readonly concept: ConceptId;
  readonly open: string | null;
}

/** This function reads the route from the text of the hash, with no `#`, for example `pond/vex`. */
export function routeOf(text: string): Route {
  const [first, second] = text.split("/");
  const concept = concepts.find((c) => c.id === first)?.id ?? "pond";
  const open = second && itemById(second)?.kind === "site" ? second : null;
  return { concept, open };
}

/** This function reads the route of the hash of the address at the first render of the page. */
export function currentRoute(): Route {
  return routeOf(hashText(location.hash));
}

/**
 * This function gives the route to `listener` at its start and at each change of the hash. A second link to the page in
 * the same tab changes only the hash, so the listener gives the new view then. It gives the function that stops the calls.
 */
export function followRoute(listener: (route: Route) => void): () => void {
  return followHash((text) => listener(routeOf(text)));
}
