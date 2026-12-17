import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/actualites")({
  component: NewsLayout,
});

function NewsLayout() {
  return <Outlet />;
}
