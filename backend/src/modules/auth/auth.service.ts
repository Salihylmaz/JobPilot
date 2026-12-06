import * as argon2 from "argon2";
import { db } from "../../db/client.js";
import { users } from "../../db/schema.js";
import type { RegisterInput, LoginInput } from "./auth.schemas.js";
import { eq } from "drizzle-orm";
import jwt from "jsonwebtoken";
import { env } from "../../config/env.js";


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


export class InvalidCredentialsError extends Error {
    constructor() {
        super("Invalid credentials");
        this.name = "InvalidCredentialsError";
    }
}

let dummyHash: string | undefined;
async function getDummyHash(): Promise<string> {
    dummyHash ??= await argon2.hash("dummy-password");
    return dummyHash;
}

export async function loginUser(input: LoginInput) {
    const [user] = await db.select().from(users).where(eq(users.email, input.email));

    const hashToCheck = user ? user.passwordHash : await getDummyHash();
    const passwordOk = await argon2.verify(hashToCheck, input.password);

    if (!user || !passwordOk) {
        throw new InvalidCredentialsError();
    }

    const token = jwt.sign({ sub: String(user.id) }, env.JWT_SECRET, { expiresIn: "15m" });
    return { token };
}