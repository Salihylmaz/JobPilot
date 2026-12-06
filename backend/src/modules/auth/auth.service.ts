import * as argon2 from "argon2";
import { db } from "../../db/client.js";
import { users } from "../../db/schema.js";
import type { RegisterInput } from "./auth.schemas.js";

export class EmailAlreadyExistsError extends Error {
    constructor() {
        super("Email already exists");
        this.name = "EmailAlreadyExistsError";
    }
}

function isUniqueViolation(err: unknown): boolean {
    const e = err as { code?: string; cause?: { code?: string } };
    return e?.code === "23505" || e?.cause?.code === "23505";
}

export async function registerUser(input: RegisterInput) {
    const passwordHash = await argon2.hash(input.password);

    try {
        const [user] = await db
            .insert(users)
            .values({ name: input.name, email: input.email, passwordHash })
            .returning({
                id: users.id,
                name: users.name,
                email: users.email,
                createdAt: users.createdAt,
            });
        return user;
    } catch (err) {
        if (isUniqueViolation(err)) throw new EmailAlreadyExistsError();
        throw err;
    }
}