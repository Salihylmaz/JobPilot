import { createHmac, timingSafeEqual } from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import { env } from "../../config/env.js";

function unauthorized(res: Response) {
    return res.status(401).json({ error: "Unauthorized" });
}

export function verifySignature(req: Request, res: Response, next: NextFunction) {
    const rawBody = (req as any).rawBody as Buffer | undefined;
    const header = req.header("x-signature");

    if (!rawBody || !header) {
        return unauthorized(res);
    }

    const expected = createHmac("sha256", env.WEBHOOK_SECRET)
        .update(rawBody)
        .digest(); // Buffer (32 byte)
    const received = Buffer.from(header, "hex");

    if (received.length !== expected.length || !timingSafeEqual(received, expected)) {
        return unauthorized(res);
    }

    next();
    console.log("rawBody:", rawBody ? rawBody.length : "YOK", "| header:", header);
}

