// 访问统计接进后端的插口：匿名信标接口 + 后台读数 + 每日明细清理。
// 框架不导入这个文件，只通过 site/modules/server.ts 的清单装进来。
import { defineServerModule } from "@onebizradar/backend/modules";
import { registerHttp } from "./backend/api.ts";
import { pruneVisits } from "./backend/store.ts";

export default defineServerModule({
  name: "visits",
  http: registerHttp,
  retention: pruneVisits,
});
