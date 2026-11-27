// 机会模块后台页面的写操作：同源 fetch 到 /api/admin/*，带管理员会话的 CSRF。
// 引擎后台写接口（adminHandler）要求 x-csrf-token；这里的 csrf 由页面 loader 读 /api/admin/me 拿到。
export class AdminError extends Error {}

export async function adminFetch<T>(path: string, csrf: string, method: "POST" | "PATCH", body?: unknown): Promise<T> {
  const res = await fetch(path, {
    method,
    credentials: "same-origin",
    headers: { ...(body === undefined ? {} : { "content-type": "application/json" }), "x-csrf-token": csrf },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (res.status === 401) {
    window.location.href = `/api/auth/login?return=${encodeURIComponent(window.location.pathname + window.location.search)}`;
    throw new AdminError("会话已过期");
  }
  const text = await res.text();
  const json = text ? (JSON.parse(text) as Record<string, unknown>) : {};
  if (!res.ok) throw new AdminError((json.detail as string) ?? `请求失败（${res.status}）`);
  return json as T;
}
