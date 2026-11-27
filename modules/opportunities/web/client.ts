// 浏览器端的小工具：匿名设备键和自己的研究记录。
// 「我的机会」不需要注册登录：浏览器本地生成一个随机键，服务端只按这个键存读者自己的记录。
// 换设备或清空浏览器存储就看不到旧记录，这一点在页面上写清楚。

const KEY = "obr-user-key";

function storage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

/** 已经生成的设备键；没有就返回 null（还没收藏过任何机会）。 */
export function readUserKey(): string | null {
  if (typeof window === "undefined") return null;
  const held = storage()?.getItem(KEY);
  return held && /^[A-Za-z0-9_-]{16,64}$/.test(held) ? held : null;
}

/** 取设备键，没有就生成一个。生成失败（浏览器禁用存储）时返回 null。 */
export function ensureUserKey(): string | null {
  const held = readUserKey();
  if (held) return held;
  const store = storage();
  if (!store) return null;
  const bytes = new Uint8Array(18);
  crypto.getRandomValues(bytes);
  const value = Array.from(bytes, (b) => b.toString(36).padStart(2, "0")).join("").slice(0, 32);
  try {
    store.setItem(KEY, value);
  } catch {
    return null;
  }
  return value;
}

async function call<T>(path: string, init: RequestInit & { key?: string | null } = {}): Promise<T> {
  const headers: Record<string, string> = { accept: "application/json", ...(init.headers as Record<string, string> | undefined) };
  if (init.key) headers["x-obr-user"] = init.key;
  if (init.body) headers["content-type"] = "application/json";
  const res = await fetch(path, { ...init, headers });
  if (!res.ok) throw new Error(`${res.status}`);
  return (await res.json()) as T;
}

export const getJson = <T>(path: string, key?: string | null) => call<T>(path, { key });
export const postJson = <T>(path: string, body: unknown, key: string) =>
  call<T>(path, { method: "POST", body: JSON.stringify(body), key });
