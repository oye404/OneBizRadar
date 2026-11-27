// 机会模块的地址：机会库、机会详情、产品案例、我的机会。
// 这些路径都由 api 进程提供数据（/api/opportunities、/api/cases、/api/my/…），
// 网页只经 HTTP 读它们，和框架其它页面一样。
import { defineModule } from "@onebizradar/contracts/modules";

export default defineModule({
  name: "opportunities",
  pages: [
    { path: "opportunities", file: "web/list.tsx", id: "opportunities" },
    { path: "opportunities/:slug", file: "web/detail.tsx", id: "opportunity" },
    { path: "cases", file: "web/cases.tsx", id: "cases" },
    { path: "cases/:slug", file: "web/case.tsx", id: "case" },
    { path: "mine", file: "web/mine.tsx", id: "mine" },
    // 后台（/admin/*）：机会管理、证据审核、信号与案例管理、验证记录查看。
    { path: "opportunities", file: "web/admin/opportunities.tsx", admin: true, nav: "机会" },
    { path: "opportunities/:id", file: "web/admin/opportunity.tsx", admin: true, nav: "机会详情" },
    { path: "signals", file: "web/admin/signals.tsx", admin: true, nav: "信号" },
    { path: "cases", file: "web/admin/cases.tsx", admin: true, nav: "案例" },
  ],
});
