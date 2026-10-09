import type { SourcePolicy } from "./types";

export interface PolicyDecision {
  allowed: boolean;
  reason:
    | "allowed"
    | "invalid_url"
    | "host_not_allowed"
    | "robots_denied"
    | "login_required";
}

export function evaluateUrlPolicy(
  rawUrl: string,
  policy: SourcePolicy,
): PolicyDecision {
  let url: URL;
  try {
    url = new URL(rawUrl);
  } catch {
    return { allowed: false, reason: "invalid_url" };
  }

  if (url.protocol !== "https:")
    return { allowed: false, reason: "invalid_url" };
  if (!policy.allowedHosts.includes(url.hostname))
    return { allowed: false, reason: "host_not_allowed" };
  if (!policy.robotsAllowed) return { allowed: false, reason: "robots_denied" };
  if (policy.requiresLogin) return { allowed: false, reason: "login_required" };
  return { allowed: true, reason: "allowed" };
}

export function parseRobotsDisallow(
  content: string,
  userAgent = "*",
): string[] {
  const lines = content
    .split(/\r?\n/)
    .map((line) => line.split("#", 1)[0].trim());
  const disallowed: string[] = [];
  let applies = false;

  for (const line of lines) {
    if (!line) continue;
    const separator = line.indexOf(":");
    if (separator < 0) continue;
    const key = line.slice(0, separator).trim().toLowerCase();
    const value = line.slice(separator + 1).trim();
    if (key === "user-agent") {
      applies =
        value === "*" || value.toLowerCase() === userAgent.toLowerCase();
    } else if (key === "disallow" && applies && value) {
      disallowed.push(value);
    }
  }

  return disallowed;
}

export function isPathDisallowed(
  pathname: string,
  disallowed: string[],
): boolean {
  return disallowed.some((rule) => pathname.startsWith(rule));
}
