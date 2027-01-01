import { useRouter } from "@tanstack/react-router";
import { inboxRoute } from "../router";

// Settles once the fresh articles are on the page
export function useInboxReload() {
  const router = useRouter();

  return () => router.invalidate({ filter: (match) => match.routeId === inboxRoute.id, sync: true });
}
