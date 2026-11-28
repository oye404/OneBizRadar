// 访问统计的 HTTP 接口：匿名信标 + 后台读数，由 server.ts 的 http 插口挂到 api 进程。
// 信标不读 Cookie、不存 IP，合法与非法输入都回 204（不给探测口）；只有超频回 429。
import type { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import { sessionPrincipal } from "@onebizradar/backend/admin/auth";
import { recordVisit, visitsSummary } from "./store.ts";

/** 匿名访客编号：浏览器本地生成的一串随机字符，同机会模块的设备键一个形状。 */
const KEY_PATTERN = /^[A-Za-z0-9_-]{16,64}$/;

const noStore = (reply: FastifyReply) => reply.header("Cache-Control", "no-store");

const query = (req: FastifyRequest) => req.query as Record<string, string | undefined>;

/** 数字参数，越界或非数字时取默认值。 */
function num(value: string | undefined, fallback: number, max: number): number {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) return fallback;
  return Math.min(Math.floor(n), max);
}

/** 信标带来的路径：只留站点页面，其余（接口、后台、带扩展名的资产、异常输入）丢弃。 */
function trackPath(raw: string): string | null {
  if (!raw.startsWith("/")) return null;
  let path: string;
  try {
    path = new URL(raw, "http://localhost").pathname;
  } catch {
    return null;
  }
  if (path.length > 200) return null;
  if (path === "/api" || path.startsWith("/api/") || path === "/admin" || path.startsWith("/admin/")) return null;
  const last = path.slice(path.lastIndexOf("/") + 1);
  if (last.includes(".")) return null;
  return path;
}

/** 每个地址每分钟最多 60 次信标，进程内计数（单实例部署，与 ingest 的限流同前提）。 */
const windows = new Map<string, number[]>();
function limited(ip: string): boolean {
  const now = Date.now();
  const list = (windows.get(ip) ?? []).filter((t) => now - t < 60_000);
  if (list.length >= 60) return true;
  list.push(now);
  windows.set(ip, list);
  return false;
}

export function registerHttp(app: FastifyInstance) {
  /** 页面访问信标：浏览器端 sendBeacon 发来匿名编号与路径。 */
  app.post("/api/site/track", { bodyLimit: 1024 }, async (req, reply) => {
    noStore(reply);
    if (limited(req.ip)) return reply.code(429).header("Retry-After", "60").send();
    const body = (req.body ?? {}) as { id?: unknown; path?: unknown };
    const id = typeof body.id === "string" && KEY_PATTERN.test(body.id) ? body.id : null;
    const path = typeof body.path === "string" ? trackPath(body.path) : null;
    if (id && path) await recordVisit({ path, visitor: id, now: new Date() });
    return reply.code(204).send();
  });

  /** 后台：每日访问统计（pv 与去重访客），days 钳制在 90 以内。 */
  app.get("/api/admin/visits", async (req, reply) => {
    noStore(reply);
    const admin = await sessionPrincipal(req.headers.cookie);
    if (!admin) return reply.code(401).send({ error: "unauthorized" });
    return visitsSummary(num(query(req).days, 30, 90), new Date());
  });
}
