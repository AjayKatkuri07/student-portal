import { readFile, writeFile } from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, "data");

function filePath(name) {
  return path.join(DATA_DIR, `${name}.json`);
}

export async function readCollection(name) {
  const raw = await readFile(filePath(name), "utf-8");
  return JSON.parse(raw);
}

export async function writeCollection(name, data) {
  await writeFile(filePath(name), JSON.stringify(data, null, 2), "utf-8");
}
