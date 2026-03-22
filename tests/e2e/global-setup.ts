import { rm } from "node:fs/promises";
import path from "node:path";

async function globalSetup() {
  const demoStorePath = path.join(process.cwd(), ".demo-store.json");
  await rm(demoStorePath, { force: true });
}

export default globalSetup;