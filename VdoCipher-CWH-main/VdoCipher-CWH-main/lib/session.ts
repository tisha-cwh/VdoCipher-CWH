import { cookies } from "next/headers";
import { AUTH_COOKIE, verifyAuthToken, type AuthTokenPayload } from "@/lib/auth";

/**
 * Reads the auth cookie and returns the logged-in user payload,
 * or null if there is no valid session. Use in server components
 * and route handlers (anywhere `cookies()` is available).
 */
export async function getCurrentUser(): Promise<AuthTokenPayload | null> {
  const token = (await cookies()).get(AUTH_COOKIE)?.value;
  return token ? verifyAuthToken(token) : null;
}
