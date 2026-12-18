import { createMiddleware } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { createNeonServerClient } from "./client.server";

function unauthorized() {
  return Object.assign(new Error("Unauthorized"), { statusCode: 401 });
}

export const requireNeonAuth = createMiddleware({ type: "function" }).server(
  async ({ next }) => {
    const request = getRequest();
    const authorization = request?.headers.get("authorization");
    if (!authorization?.startsWith("Bearer ")) {
      throw unauthorized();
    }
    const token = authorization.slice(7).trim();
    if (!token || token.split(".").length !== 3) throw new Error("Unauthorized");

    const supabase = createNeonServerClient(token);
    const { data, error } = await supabase.auth.getUser(token);
    if (error || !data.user) throw new Error("Unauthorized");

    return next({
      context: {
        supabase,
        userId: data.user.id,
        claims: { sub: data.user.id },
      },
    });
  },
);
