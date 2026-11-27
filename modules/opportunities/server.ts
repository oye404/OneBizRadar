// 机会模块接进后端的插口：接口、模型步骤、定时任务、sitemap。
// 框架不导入这个文件，只通过 site/modules/server.ts 的清单装进来。
import { defineServerModule } from "@onebizradar/backend/modules";
import { registerHttp } from "./backend/api.ts";
import { candidateCount, extractOpportunities } from "./backend/extract.ts";
import { buildValidationPlan, missingValidation } from "./backend/validate.ts";
import { listCases, listOpportunities } from "./backend/store.ts";

/** 采集与模型调用都被关掉时，定时任务只记一条空跑，不去调模型。 */
const modelsOn = () => process.env.MODEL_CALLS_ENABLED === "true";

/** 每天提炼一次：先从最近三天的精选资料里提机会与案例，再给还没有验证建议的机会补一份。 */
async function dailyExtraction() {
  if (!modelsOn()) return { skipped: "MODEL_CALLS_ENABLED is not true" };
  const available = await candidateCount();
  if (available === 0) return { skipped: "no selected material in the last three days" };
  const written = await extractOpportunities(40);
  // 验证建议按机会单独生成：一次一个，避免一次调用太大，一个失败也不影响其它。
  const pending = await missingValidation(3);
  let planned = 0;
  for (const id of pending) {
    try {
      if (await buildValidationPlan(id)) planned += 1;
    } catch {
      // 下一轮还会再试。
    }
  }
  return { ...written, planned };
}

export default defineServerModule({
  name: "opportunities",
  http: registerHttp,
  models: {
    opportunityExtract: {
      label: "机会提炼（从每日资料里提炼需求信号、创业机会和产品案例）",
      env: "OPPORTUNITY_EXTRACT_MODEL",
      purposes: ["opportunity_extract"],
    },
    opportunityValidate: {
      label: "机会验证建议（为一个机会写 9 项验证建议）",
      env: "OPPORTUNITY_VALIDATE_MODEL",
      purposes: ["opportunity_validate"],
    },
  },
  schedules: [
    // 每天 06:20（Asia/Shanghai），在当天采集与精选跑完之后。
    { name: "opportunities.extract", cron: "20 6 * * *", missed: "once", run: dailyExtraction, when: modelsOn },
  ],
  sitemap: {
    entries: async () => [
      ...(await listOpportunities({ limit: 200 })).map((o) => ({
        loc: `/opportunities/${o.slug}`,
        lastmod: new Date(o.publishedAt),
        changefreq: "weekly",
        priority: 0.7,
      })),
      ...(await listCases(200)).map((c) => ({
        loc: `/cases/${c.slug}`,
        lastmod: new Date(c.publishedAt),
        changefreq: "monthly",
        priority: 0.5,
      })),
    ],
  },
});
