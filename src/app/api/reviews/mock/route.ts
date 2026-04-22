import { NextRequest, NextResponse } from "next/server";
import { getUserRateLimiter } from "@/lib/rate-limit/token-bucket";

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
    const body = await req.json();
    console.log("Mock Server: Received Review ADD", body);
    return NextResponse.json({ success: true, id: body.review.id });
}

export async function PUT(req: NextRequest) {
    const limitRes = await rateLimit(req);
    if (limitRes) return limitRes;
    const body = await req.json();
    console.log("Mock Server: Received Review UPDATE", body);
    return NextResponse.json({ success: true });
}

export async function DELETE(req: NextRequest) {
    const limitRes = await rateLimit(req);
    if (limitRes) return limitRes;
    const id = req.nextUrl.searchParams.get("id");
    console.log("Mock Server: Received Review DELETE", id);
    return NextResponse.json({ success: true });
}
