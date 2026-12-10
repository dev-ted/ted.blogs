import { createRouter as createTanStackRouter } from "@tanstack/react-router"
import { routeTree } from "./routeTree.gen"

export function getRouter() {
  const router = createTanStackRouter({
    routeTree,

    scrollRestoration: true,
    defaultPreload: "intent",
    // Loader data is reused for 5 minutes, so hovering and going back don't refetch.
    defaultStaleTime: 5 * 60_000,
    defaultPreloadStaleTime: 5 * 60_000,
    // Native cross-fade between pages where the browser supports it.
    defaultViewTransition: true,
  })

  return router
}

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof getRouter>
  }
}
