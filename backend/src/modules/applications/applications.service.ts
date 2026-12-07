import { and, desc, eq } from "drizzle-orm";
import { db } from "../../db/client.js";
import { applications } from "../../db/schema.js";
import type {
    CreateApplicationInput,
    UpdateApplicationInput,
} from "./applications.schemas.js";

// Her fonksiyonun ilk parametresi userId. Bu değer her zaman giriş yapmış
// kullanıcıdan (req.user.id) gelir, istek gövdesinden asla.

export async function createApplication(userId: number, input: CreateApplicationInput) {
    // userId spread'den SONRA yazılıyor: gövdede userId olsa bile ezilir.
    const [row] = await db
        .insert(applications)
        .values({ ...input, userId })
        .returning();
    return row;
}

export async function listApplications(userId: number) {
    return db
        .select()
        .from(applications)
        .where(eq(applications.userId, userId))
        .orderBy(desc(applications.createdAt));
}

export async function getApplication(userId: number, id: number) {
    const [row] = await db
        .select()
        .from(applications)
        .where(and(eq(applications.id, id), eq(applications.userId, userId)));
    return row ?? null;
}

export async function updateApplication(
    userId: number,
    id: number,
    input: UpdateApplicationInput,
) {
    const [row] = await db
        .update(applications)
        .set(input)
        .where(and(eq(applications.id, id), eq(applications.userId, userId)))
        .returning();
    return row ?? null;
}

export async function deleteApplication(userId: number, id: number) {
    const [row] = await db
        .delete(applications)
        .where(and(eq(applications.id, id), eq(applications.userId, userId)))
        .returning({ id: applications.id });
    return row ?? null;
}