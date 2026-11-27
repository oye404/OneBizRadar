// 为一个已有机会重新生成验证建议（9 项）。模型只给建议，判断仍由人做：
// AI 不会把机会标成「已验证」，状态只能靠用户自己的验证记录推进。
import { SITE } from "@onebizradar/site";
import { sql } from "@onebizradar/backend/db";
import { chatJson } from "@onebizradar/backend/providers/llm";
import { modelRoute } from "@onebizradar/backend/editorial/models";
import { promptText, promptVersion } from "@onebizradar/backend/editorial/prompts";
import { ValidationPlanSchema, type Opportunity } from "./schema.ts";
import { getOpportunityById } from "./store.ts";

const PROMPT = "opportunity-validate";

function brief(o: Opportunity): string {
  return [
    `机会：${o.name}`,
    `一句话：${o.oneLiner}`,
    `目标用户：${o.targetUsers || "未知"}`,
    `场景：${o.scenario || "未知"}`,
    `痛点：${o.pain || "未知"}`,
    `需求证据：${o.demandEvidence || "无"}`,
    `现有方案：${o.existingSolutions || "未知"}`,
    `竞争对手：${o.competitors.length ? o.competitors.join("、") : "未知"}`,
    `现有产品的不足：${o.gaps || "未知"}`,
    `商业模式假设：${o.businessModel || "待验证"}`,
    `付费证据：${o.paidEvidence || "尚无"}`,
    `一人切入方式：${o.soloEntry || "未知"}`,
    `获客渠道：${o.acquisition || "未知"}`,
    `证据等级：${o.evidenceLevel}`,
    `已知的未知：${o.unknowns.length ? o.unknowns.join("；") : "未列出"}`,
  ].join("\n");
}

/** 生成并写回验证计划。返回新的计划，机会不存在时返回 null。 */
export async function buildValidationPlan(id: number): Promise<Opportunity["validation"] | null> {
  const opportunity = await getOpportunityById(id);
  if (!opportunity) return null;

  const { model, fallbackModel } = await modelRoute("opportunityValidate");
  const result = await chatJson({
    model,
    fallbackModel,
    purpose: "opportunity_validate",
    subject: `opportunity:${id}`,
    promptVersion: promptVersion(PROMPT),
    system: promptText(PROMPT, { siteName: SITE.name }),
    user: brief(opportunity),
    schema: ValidationPlanSchema,
    temperature: 0.4,
    maxTokens: 1600,
  });

  await sql`UPDATE opportunities SET validation = ${sql.json(result.data)}, updated_at = now() WHERE id = ${id}`;
  return result.data;
}

/** 还没有验证建议的机会（定时任务补齐用）。 */
export async function missingValidation(limit = 3): Promise<number[]> {
  const rows = await sql<{ id: number }[]>`
    SELECT id FROM opportunities
    WHERE visibility = 'public' AND (validation->>'assumption' IS NULL OR validation->>'assumption' = '')
    ORDER BY published_at DESC LIMIT ${limit}`;
  return rows.map((row) => Number(row.id));
}
