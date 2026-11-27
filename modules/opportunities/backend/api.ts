// 机会模块的 HTTP 接口，由 server.ts 的 http 插口挂到 api 进程。
// 公开的读接口只返回已公开的内容；写接口只写读者自己的研究记录（匿名设备键），
// 后台的写接口另走 sessionPrincipal 鉴权。
import type { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import { sessionPrincipal } from "@onebizradar/backend/admin/auth";
import { extractOpportunities } from "./extract.ts";
import { buildValidationPlan } from "./validate.ts";
import {
  adminGetOpportunity,
  adminList,
  adminListCases,
  appendValidation,
  getCase,
  getCasesForOpportunity,
  getOpportunity,
  getSignalsFor,
  getUserEntry,
  getUserOpportunities,
  getValidationRecordsForOpportunity,
  listCases,
  listOpportunities,
  listSignals,
  saveUserState,
  updateOpportunity,
} from "./store.ts";
import { EVIDENCE_LEVELS, OPPORTUNITY_STATUSES, RESEARCH_STATUSES, type ValidationRecord } from "./schema.ts";

/** 匿名设备键：读者浏览器本地生成的一串随机字符，用来存自己的研究记录。 */
const KEY_PATTERN = /^[A-Za-z0-9_-]{16,64}$/;

function userKey(req: FastifyRequest): string | null {
  const raw = req.headers["x-obr-user"];
  const value = Array.isArray(raw) ? raw[0] : raw;
  return value && KEY_PATTERN.test(value) ? value : null;
}

const publicCache = (reply: FastifyReply, seconds: number) => reply.header("Cache-Control", `public, max-age=${seconds}`);
const noStore = (reply: FastifyReply) => reply.header("Cache-Control", "no-store");

const query = (req: FastifyRequest) => req.query as Record<string, string | undefined>;
const param = (req: FastifyRequest, name: string) => (req.params as Record<string, string>)[name] ?? "";

/** 数字参数，越界或非数字时取默认值。 */
function num(value: string | undefined, fallback: number, max: number): number {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) return fallback;
  return Math.min(Math.floor(n), max);
}

export function registerHttp(app: FastifyInstance) {
  /** 机会列表：按发布日期倒序，可按四大分类筛选。 */
  app.get("/api/opportunities", async (req, reply) => {
    const f = query(req);
    const entries = await listOpportunities({ category: f.category ?? null, limit: num(f.limit, 60, 200) });
    publicCache(reply, 60);
    return { entries };
  });

  /** 机会详情：机会本体 + 支撑它的需求信号 + 相关产品案例。 */
  app.get("/api/opportunities/:slug", async (req, reply) => {
    const opportunity = await getOpportunity(param(req, "slug"));
    if (!opportunity) return reply.code(404).send({ error: "not_found" });
    const [signals, cases] = await Promise.all([getSignalsFor(opportunity.id), getCasesForOpportunity(opportunity.id)]);
    publicCache(reply, 60);
    return { opportunity, signals, cases };
  });

  app.get("/api/cases", async (req, reply) => {
    const entries = await listCases(num(query(req).limit, 60, 200));
    publicCache(reply, 60);
    return { entries };
  });

  app.get("/api/cases/:slug", async (req, reply) => {
    const entry = await getCase(param(req, "slug"));
    if (!entry) return reply.code(404).send({ error: "not_found" });
    publicCache(reply, 60);
    return { entry };
  });

  /** 我保存的机会：收藏、研究状态、备注、验证记录。 */
  app.get("/api/my/opportunities", async (req, reply) => {
    noStore(reply);
    const key = userKey(req);
    if (!key) return { entries: [], keyRequired: true };
    return { entries: await getUserOpportunities(key) };
  });

  app.get("/api/my/opportunities/:id", async (req, reply) => {
    noStore(reply);
    const key = userKey(req);
    if (!key) return { entry: null, keyRequired: true };
    return { entry: await getUserEntry(key, Number(param(req, "id"))) };
  });

  /** 保存/取消收藏，或改研究状态、备注、下一步。 */
  app.post("/api/my/opportunities/:id", async (req, reply) => {
    noStore(reply);
    const key = userKey(req);
    if (!key) return reply.code(400).send({ error: "missing_user_key" });
    const id = Number(param(req, "id"));
    if (!Number.isInteger(id) || id <= 0) return reply.code(400).send({ error: "bad_id" });
    const body = (req.body ?? {}) as { researchStatus?: string; note?: string; nextAction?: string; saved?: boolean };
    if (body.researchStatus && !(RESEARCH_STATUSES as readonly string[]).includes(body.researchStatus)) {
      return reply.code(400).send({ error: "bad_status" });
    }
    await saveUserState(key, id, {
      researchStatus: body.researchStatus,
      note: typeof body.note === "string" ? body.note.slice(0, 4000) : undefined,
      nextAction: typeof body.nextAction === "string" ? body.nextAction.slice(0, 500) : undefined,
      saved: body.saved,
    });
    return { entry: await getUserEntry(key, id) };
  });

  /** 追加一条验证记录。AI 不参与：这是读者自己做的验证。 */
  app.post("/api/my/opportunities/:id/validations", async (req, reply) => {
    noStore(reply);
    const key = userKey(req);
    if (!key) return reply.code(400).send({ error: "missing_user_key" });
    const id = Number(param(req, "id"));
    if (!Number.isInteger(id) || id <= 0) return reply.code(400).send({ error: "bad_id" });
    const body = (req.body ?? {}) as Partial<ValidationRecord>;
    const text = (value: unknown, max: number) => (typeof value === "string" ? value.slice(0, max) : "");
    const record: ValidationRecord = {
      date: text(body.date, 10) || new Date().toISOString().slice(0, 10),
      method: text(body.method, 40),
      contacts: Number.isFinite(Number(body.contacts)) ? Math.max(0, Math.min(100000, Math.floor(Number(body.contacts)))) : 0,
      feedback: text(body.feedback, 4000),
      paid: body.paid === true,
      result: text(body.result, 4000),
      decision: text(body.decision, 40),
      note: text(body.note, 2000),
      createdAt: new Date().toISOString(),
    };
    if (!record.method) return reply.code(400).send({ error: "missing_method" });
    await appendValidation(key, id, record);
    return { entry: await getUserEntry(key, id) };
  });

  /** 后台读接口：只认已登录的管理员会话。 */
  async function adminGuard(req: FastifyRequest, reply: FastifyReply, csrf = false) {
    const admin = await sessionPrincipal(req.headers.cookie);
    if (!admin) {
      reply.code(401).send({ error: "unauthorized" });
      return null;
    }
    if (csrf && req.headers["x-csrf-token"] !== admin.csrf) {
      reply.code(403).send({ error: "forbidden" });
      return null;
    }
    return admin;
  }

  /** 后台：机会列表（含未公开），附信号数、案例数。 */
  app.get("/api/admin/opportunities", async (req, reply) => {
    noStore(reply);
    if (!(await adminGuard(req, reply))) return;
    const entries = await adminList(num(query(req).limit, 60, 300));
    return { entries };
  });

  /** 后台：机会详情 + 关联信号 + 关联案例 + 该机会的读者验证记录。 */
  app.get("/api/admin/opportunities/:id", async (req, reply) => {
    noStore(reply);
    if (!(await adminGuard(req, reply))) return;
    const id = Number(param(req, "id"));
    if (!Number.isInteger(id) || id <= 0) return reply.code(400).send({ error: "bad_id" });
    const opportunity = await adminGetOpportunity(id);
    if (!opportunity) return reply.code(404).send({ error: "not_found" });
    const [signals, cases, validations] = await Promise.all([
      getSignalsFor(id),
      getCasesForOpportunity(id),
      getValidationRecordsForOpportunity(id),
    ]);
    return { opportunity, signals, cases, validations };
  });

  /** 后台：更新机会的系统状态、证据等级（证据审核）或可见性。 */
  app.patch("/api/admin/opportunities/:id", async (req, reply) => {
    noStore(reply);
    if (!(await adminGuard(req, reply, true))) return;
    const id = Number(param(req, "id"));
    if (!Number.isInteger(id) || id <= 0) return reply.code(400).send({ error: "bad_id" });
    const body = (req.body ?? {}) as { status?: string; evidenceLevel?: string; visibility?: string };
    if (body.status && !(OPPORTUNITY_STATUSES as readonly string[]).includes(body.status)) return reply.code(400).send({ error: "bad_status" });
    if (body.evidenceLevel && !(EVIDENCE_LEVELS as readonly string[]).includes(body.evidenceLevel)) return reply.code(400).send({ error: "bad_evidence" });
    if (body.visibility && !["public", "hidden"].includes(body.visibility)) return reply.code(400).send({ error: "bad_visibility" });
    const updated = await updateOpportunity(id, { status: body.status, evidenceLevel: body.evidenceLevel, visibility: body.visibility });
    if (!updated) return reply.code(404).send({ error: "not_found" });
    return { opportunity: updated };
  });

  /** 后台：需求信号列表，附所属机会。 */
  app.get("/api/admin/signals", async (req, reply) => {
    noStore(reply);
    if (!(await adminGuard(req, reply))) return;
    return { entries: await listSignals(num(query(req).limit, 60, 300)) };
  });

  /** 后台：产品案例列表，附关联机会。 */
  app.get("/api/admin/cases", async (req, reply) => {
    noStore(reply);
    if (!(await adminGuard(req, reply))) return;
    return { entries: await adminListCases(num(query(req).limit, 60, 300)) };
  });

  /** 后台：手动触发一次机会提炼（每天也会由定时任务跑一次）。 */
  app.post("/api/admin/opportunities/extract", async (req, reply) => {
    noStore(reply);
    if (!(await adminGuard(req, reply, true))) return;
    return extractOpportunities(40);
  });

  /** 后台：为某个机会重新生成验证建议。 */
  app.post("/api/admin/opportunities/:id/validate", async (req, reply) => {
    noStore(reply);
    if (!(await adminGuard(req, reply, true))) return;
    const id = Number(param(req, "id"));
    if (!Number.isInteger(id) || id <= 0) return reply.code(400).send({ error: "bad_id" });
    const plan = await buildValidationPlan(id);
    if (!plan) return reply.code(404).send({ error: "not_found" });
    return { validation: plan };
  });
}
