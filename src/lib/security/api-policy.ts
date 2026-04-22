// Security rules/policy layer for API endpoints using Upstash Redis
import { NextRequest } from "next/server";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

export interface APIPolicy {
  allowedOrigins: string[];
  requireAuth: boolean;
}

const DEFAULT_POLICY: APIPolicy = {
  allowedOrigins: ["*"], // In production, specify actual origins
  requireAuth: false,
};

// Feature flag for Redis usage - allows fallback if Redis goes down
const ENABLE_REDIS_RATE_LIMIT = process.env.ENABLE_REDIS_RATE_LIMIT !== "false";

let redis: Redis | null = null;
let ratelimit: Ratelimit | null = null;

try {
  if (ENABLE_REDIS_RATE_LIMIT && process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
    redis = Redis.fromEnv();
    ratelimit = new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(60, "1 m"), // 60 requests per minute
      analytics: true,
      prefix: "@upstash/ratelimit",
    });
  }
} catch (e) {
  console.warn("[RateLimit] Failed to initialize Redis. Falling back to open access.");
}

export async function checkAPIPolicy(
  request: NextRequest,
  policy: Partial<APIPolicy> = {}
): Promise<{ allowed: boolean; reason?: string }> {
  const finalPolicy = { ...DEFAULT_POLICY, ...policy };

  // Check origin
  if (finalPolicy.allowedOrigins.length > 0 && !finalPolicy.allowedOrigins.includes("*")) {
    const origin = request.headers.get("origin");
    if (origin && !finalPolicy.allowedOrigins.includes(origin)) {
      return { allowed: false, reason: "Origin not allowed" };
    }
  }

  // Check authentication if required
  if (finalPolicy.requireAuth) {
    const authHeader = request.headers.get("authorization");
    if (!authHeader) {
      return { allowed: false, reason: "Authentication required" };
    }
  }

  // Rate limiting via Upstash
  if (ratelimit) {
    try {
      const clientId = getClientId(request);
      const { success } = await ratelimit.limit(clientId);
      if (!success) {
        return { allowed: false, reason: "Rate limit exceeded" };
      }
    } catch (e) {
      // Fallback Strategy: If Redis lookup fails (network issue), allow the request
      // We don't want to bring down the whole app if Redis is unreachable
      console.warn("[RateLimit] Redis check failed, bypassing rate limit.");
    }
  }

  return { allowed: true };
}

function getClientId(request: NextRequest): string {
  // Use IP address or API key
  const forwarded = request.headers.get("x-forwarded-for");
  const ip = forwarded ? forwarded.split(",")[0].trim() : "127.0.0.1";
  // Fallback to API key if available
  const apiKey = request.headers.get("x-api-key");
  return apiKey || ip;
}
