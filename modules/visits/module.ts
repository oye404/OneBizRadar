// 访问统计的地址：只有一个后台页，没有公开页面。
import { defineModule } from "@onebizradar/contracts/modules";

export default defineModule({
  name: "visits",
  pages: [
    { path: "visits", file: "web/admin/visits.tsx", admin: true, nav: "访问统计" },
  ],
});
