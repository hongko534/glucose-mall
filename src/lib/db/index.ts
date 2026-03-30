import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import * as schema from "./schema";
import path from "path";
import fs from "fs";

// Vercel 서버리스: 프로젝트 루트의 DB를 /tmp에 복사 (쓰기 가능 영역)
// 로컬: 프로젝트 루트에 직접 사용
function getDbPath(): string {
  const projectDb = path.join(process.cwd(), "glucose-mall.db");

  // Vercel 환경이면 /tmp로 복사
  if (process.env.VERCEL) {
    const tmpDb = "/tmp/glucose-mall.db";
    if (!fs.existsSync(tmpDb) && fs.existsSync(projectDb)) {
      fs.copyFileSync(projectDb, tmpDb);
    }
    return tmpDb;
  }

  return projectDb;
}

const dbPath = getDbPath();
const sqlite = new Database(dbPath);
sqlite.pragma("journal_mode = WAL");

export const db = drizzle(sqlite, { schema });
export { schema };
