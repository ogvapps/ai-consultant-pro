import fs from "fs/promises";
import path from "path";

const DB_PATH = path.join(process.cwd(), "db.json");

import { ClientFormData } from "./schemas";

export interface AuditRecord {
    id: string;
    userId: string; // Owner of the audit
    name: string;
    industry: string;
    date: string;
    status: "Completed" | "Pending";
    data: any; // Full AI report
    context?: ClientFormData; // Original form data for regeneration
}

async function getDB(): Promise<AuditRecord[]> {
    try {
        const data = await fs.readFile(DB_PATH, "utf-8");
        return JSON.parse(data);
    } catch (error) {
        // If file doesn't exist, return empty array
        return [];
    }
}

async function saveDB(data: AuditRecord[]) {
    await fs.writeFile(DB_PATH, JSON.stringify(data, null, 2));
}

export async function getAudits(userId?: string) {
    const db = await getDB();
    if (!userId) return db; // Return all if no userId (admin/debug), or maybe empty? Let's return all for now for backward compatibility or ease.
    return db.filter(record => record.userId === userId || !record.userId); // Show owned + legacy (no userId)
}

export async function getAuditById(id: string) {
    const db = await getDB();
    return db.find((record) => record.id === id);
}

export async function saveAudit(record: AuditRecord) {
    const db = await getDB();
    db.push(record);
    await saveDB(db);
    return record;
}

export async function deleteAudit(id: string, userId?: string) {
    const db = await getDB();
    // If userId is provided, ensure ownership
    const record = db.find(r => r.id === id);
    if (!record) return false;

    // Legacy support: if record has no userId, anyone can delete? Or adopt it? 
    // Secure approach: Only allow if id matches.
    if (userId && record.userId && record.userId !== userId) {
        return false; // Unauthorized
    }

    const newDb = db.filter((record) => record.id !== id);
    await saveDB(newDb);
    return true;
}

export async function updateAudit(id: string, data: any, userId?: string) {
    const db = await getDB();
    const index = db.findIndex((record) => record.id === id);

    if (index === -1) return false;

    // Ownership check
    if (userId && db[index].userId && db[index].userId !== userId) {
        return false;
    }

    db[index].data = data;
    await saveDB(db);
    return true;
}
