/**
 * Where the login page may send the browser after a successful sign-in: the
 * same-origin location named by its `next` query, or the app root.
 *
 * Under a sub-path deployment (`NEXT_PUBLIC_BASE_PATH`, e.g. `/pi-web` behind
 * View-GA), the app root is `appPath("/")`, not site `/`, or a password login
 * from `/pi-web/` lands the browser on View-GA root. Valid `next` paths are
 * also re-rooted through `appPath()` (idempotent when already prefixed), so a
 * stripped `"/?session=abc"` stays inside the app.
 *
 * A leading `/` alone does not prove the target is local: the URL parser reads
 * `/\evil.example` and `/<TAB>/evil.example` as `//evil.example`, another host.
 * Resolve against the page origin and require that the origin is unchanged.
 */
import { appPath } from "./app-path.js";

export function safeLoginDestination(next: string | null, origin: string): string {
  const fallback = appPath("/");
  if (!next?.startsWith("/")) return fallback;
  try {
    const url = new URL(next, origin);
    if (url.origin !== origin) return fallback;
    const prefixed = appPath(url.pathname);
    if (prefixed !== url.pathname) url.pathname = prefixed;
    return url.href;
  } catch {
    return fallback;
  }
}
