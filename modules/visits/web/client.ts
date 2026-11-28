// 匿名访客编号与页面访问信标。编号只存在这个浏览器的 localStorage 里（无 Cookie、无 IP、
// 无任何身份信息），丢了就重新生成——清了浏览数据或隐私模式下会重复算新访客，如实如此。
const KEY = "obr-visit-id";
const ID_PATTERN = /^[A-Za-z0-9_-]{16,64}$/;

function storage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

/** 这个浏览器的访客编号，没有就生成一个并保存；localStorage 不可用时返回 null（不计）。 */
function ensureVisitorId(): string | null {
  const s = storage();
  if (!s) return null;
  const existing = s.getItem(KEY);
  if (existing && ID_PATTERN.test(existing)) return existing;
  const bytes = crypto.getRandomValues(new Uint8Array(18));
  const id = Array.from(bytes, (b) => b.toString(36).padStart(2, "0")).join("").slice(0, 32);
  s.setItem(KEY, id);
  return id;
}

/** 上报一次页面访问：sendBeacon 发完即忘，失败了也不重试（少计一次没关系）。 */
export function track(pathname: string): void {
  const id = ensureVisitorId();
  if (!id) return;
  const body = JSON.stringify({ id, path: pathname.slice(0, 200) });
  if (typeof navigator.sendBeacon === "function") {
    navigator.sendBeacon("/api/site/track", new Blob([body], { type: "application/json" }));
  } else {
    void fetch("/api/site/track", { method: "POST", body, keepalive: true, headers: { "Content-Type": "application/json" } }).catch(() => {});
  }
}
