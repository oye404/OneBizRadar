// 访问统计接进网页的插口：一个常驻的空组件，公开页面每次渲染或 SPA 导航后上报一次匿名 PV。
// 后台页面不挂它（root.tsx 的 admin 分支提前返回），后台自己的浏览不计入。
import { useEffect, useRef } from "react";
import { useLocation } from "react-router";
import { defineWebModule } from "../../apps/web/app/modules";
import { track } from "./web/client.ts";

function TrackView() {
  const { pathname } = useLocation();
  // 开发模式 StrictMode 会把 effect 跑两遍；同一路径 300ms 内的重复上报丢弃，不影响正常连续访问。
  const last = useRef<{ path: string; at: number }>({ path: "", at: 0 });
  useEffect(() => {
    const now = Date.now();
    if (last.current.path === pathname && now - last.current.at < 300) return;
    last.current = { path: pathname, at: now };
    track(pathname);
  }, [pathname]);
  return null;
}

export default defineWebModule({
  name: "visits",
  root: { Bottom: TrackView },
});
