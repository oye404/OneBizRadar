// 机会模块接进网页的插口：左侧导航里的一组入口，手机底部的标签，我的页面上的入口。
// 页面本身来自 module.ts（routes.ts 按那个清单注册路由）。
import { defineWebModule } from "../../apps/web/app/modules";
import { IconBookmark, IconSparkles, IconTrendUp } from "../../apps/web/app/components/icons";
import { L } from "../../apps/web/app/lib/i18n";

export default defineWebModule({
  name: "opportunities",
  // 桌面侧边栏：在引擎的「内容」之后，单独一节。
  sidebar: {
    sectionKey: "opportunities",
    section: L("机会", "Opportunities"),
    items: [
      { to: "/opportunities", label: L("机会库", "Opportunities"), icon: IconSparkles, covers: ["/cases"] },
      { to: "/mine", label: L("我的机会", "My Opportunities"), icon: IconBookmark },
    ],
  },
  // 手机底部：放在「我的」之前。
  tabs: [
    { key: "opportunities", to: "/opportunities", label: L("机会", "Opportunities"), icon: IconSparkles, covers: ["/cases"] },
  ],
  // 「我的」页面上的一行。
  tools: [{ to: "/mine", label: L("我的机会", "My Opportunities"), icon: <IconTrendUp size={18} /> }],
});
