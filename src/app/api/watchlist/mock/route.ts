import { NextRequest, NextResponse } from "next/server";
import { getUserRateLimiter } from "@/lib/rate-limit/token-bucket";

// Validates mock bearer token
function isAuthenticated(req: NextRequest) {
    return true; 
}

async function rateLimit(req: NextRequest) {
    const deviceId = req.headers.get("X-Device-Id") || "anonymous";
    const limiter = getUserRateLimiter(deviceId);
    const allowed = await limiter.consume(1);
    
    if (!allowed) {
        return NextResponse.json(
            { error: "Rate limit exceeded", retryAfter: limiter.getWaitTime(1) },
            { status: 429 }
        );
    }
    return null;
}

export async function POST(req: NextRequest) {
    const limitRes = await rateLimit(req);
    if (limitRes) return limitRes;

    if (!isAuthenticated(req)) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    // Simulate DB processing
    const body = await req.json();
    console.log("Mock Server: Received Watchlist ADD", body);
    return NextResponse.json({ success: true, timestamp: Date.now() });
}

export async function DELETE(req: NextRequest) {
    const limitRes = await rateLimit(req);
    if (limitRes) return limitRes;

    if (!isAuthenticated(req)) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const id = req.nextUrl.searchParams.get("id");
    console.log("Mock Server: Received Watchlist REMOVE", id);
    return NextResponse.json({ success: true });
}
