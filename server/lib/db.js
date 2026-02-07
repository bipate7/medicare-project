import { promises as fs } from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dataDir = path.join(__dirname, "..", "data");
const dbPath = path.join(dataDir, "db.json");

const emptyDb = {
  users: [],
  patients: [],
  appointments: [],
  prescriptions: [],
  invoices: []
};

async function ensureDbFile() {
  await fs.mkdir(dataDir, { recursive: true });
  try {
    await fs.access(dbPath);
  } catch {
    await fs.writeFile(dbPath, JSON.stringify(emptyDb, null, 2), "utf8");
  }
}

export async function readDb() {
  await ensureDbFile();
  const raw = await fs.readFile(dbPath, "utf8");
  const parsed = JSON.parse(raw);
  return {
    users: Array.isArray(parsed.users) ? parsed.users : [],
    patients: Array.isArray(parsed.patients) ? parsed.patients : [],
    appointments: Array.isArray(parsed.appointments) ? parsed.appointments : [],
    prescriptions: Array.isArray(parsed.prescriptions) ? parsed.prescriptions : [],
    invoices: Array.isArray(parsed.invoices) ? parsed.invoices : []
  };
}

export async function writeDb(db) {
  await ensureDbFile();
  const tmpPath = `${dbPath}.tmp`;
  await fs.writeFile(tmpPath, JSON.stringify(db, null, 2), "utf8");
  await fs.rename(tmpPath, dbPath);
}

export async function updateDb(mutator) {
  const db = await readDb();
  const result = await mutator(db);
  await writeDb(db);
  return result;
}
