// 机会详情页底部的「我的研究」：收藏、研究状态、备注、验证记录。
// 全部在浏览器里完成，服务端只按匿名设备键存，不需要注册。
import { useEffect, useState } from "react";
import { RESEARCH_STATUS, VALIDATION_METHODS, type UserOpportunity, type ValidationRecord } from "./shared";
import { ensureUserKey, getJson, postJson } from "./client";

interface Props {
  opportunityId: number;
}

const EMPTY: Omit<ValidationRecord, "createdAt"> = {
  date: new Date().toISOString().slice(0, 10),
  method: VALIDATION_METHODS[0],
  contacts: 0,
  feedback: "",
  paid: false,
  result: "",
  decision: "",
  note: "",
};

export default function MyPanel({ opportunityId }: Props) {
  const [entry, setEntry] = useState<UserOpportunity | null>(null);
  const [ready, setReady] = useState(false);
  const [note, setNote] = useState("");
  const [nextAction, setNextAction] = useState("");
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ ...EMPTY });
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    const key = ensureUserKey();
    if (!key) {
      setReady(true);
      return;
    }
    getJson<{ entry: UserOpportunity | null }>(`/api/my/opportunities/${opportunityId}`, key)
      .then((data) => {
        setEntry(data.entry);
        setNote(data.entry?.note ?? "");
        setNextAction(data.entry?.nextAction ?? "");
        setSaved(data.entry?.saved === true);
      })
      .catch(() => undefined)
      .finally(() => setReady(true));
  }, [opportunityId]);

  async function send(patch: { researchStatus?: string; note?: string; nextAction?: string; saved?: boolean }) {
    const key = ensureUserKey();
    if (!key || busy) return;
    setBusy(true);
    try {
      const data = await postJson<{ entry: UserOpportunity | null }>(`/api/my/opportunities/${opportunityId}`, patch, key);
      setEntry(data.entry);
      setSaved(data.entry?.saved === true);
      if (data.entry) {
        setNote(data.entry.note);
        setNextAction(data.entry.nextAction);
      }
    } catch {
      // 存不上时保持原样：不假装已经保存。
    } finally {
      setBusy(false);
    }
  }

  async function addValidation() {
    const key = ensureUserKey();
    if (!key || busy || !form.method) return;
    setBusy(true);
    try {
      const data = await postJson<{ entry: UserOpportunity | null }>(`/api/my/opportunities/${opportunityId}/validations`, form, key);
      setEntry(data.entry);
      setSaved(data.entry?.saved === true);
      setForm({ ...EMPTY });
      setAdding(false);
    } catch {
      // 同上。
    } finally {
      setBusy(false);
    }
  }

  const status = entry?.researchStatus ?? "to-research";

  return (
    <section className="card mt-6 px-5 py-5" aria-labelledby="my-research">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="my-research" className="text-ui-subheading-sm font-semibold text-ink">
          我的研究
        </h2>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={!ready || busy}
            onClick={() => (saved ? send({ saved: false }) : send({ saved: true }))}
            className={`rounded-full px-3.5 py-1.5 text-ui-caption font-semibold transition-colors disabled:opacity-50 ${saved ? "bg-accent text-bg" : "well text-ink-2 hover:text-ink"}`}
          >
            {saved ? "已收藏" : "收藏"}
          </button>
          <label className="flex items-center gap-1.5 text-ui-caption text-ink-4">
            状态
            <select
              value={status}
              disabled={!ready || busy}
              onChange={(event) => send({ researchStatus: event.target.value })}
              className="rounded-control border border-line-soft bg-bg px-2 py-1 text-ui-caption text-ink-2 disabled:opacity-50"
            >
              {RESEARCH_STATUS.map((s) => (
                <option key={s.key} value={s.key}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <p className="mt-2 text-ui-caption leading-[1.7] text-ink-4">
        这里的记录只存在这台设备的浏览器里，换设备或清空浏览器数据就看不到。系统状态由证据决定，这里是你自己的进度。
      </p>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="text-ui-caption font-semibold text-ink-3">下一步</span>
          <input
            value={nextAction}
            disabled={!ready || busy}
            onChange={(event) => setNextAction(event.target.value)}
            onBlur={() => nextAction !== (entry?.nextAction ?? "") && send({ nextAction })}
            placeholder="这周要做的一件事"
            className="mt-1 w-full rounded-control border border-line-soft bg-bg px-2.5 py-1.5 text-ui-label text-ink placeholder:text-ink-4 disabled:opacity-50"
          />
        </label>
        <label className="block sm:row-span-2">
          <span className="text-ui-caption font-semibold text-ink-3">备注</span>
          <textarea
            value={note}
            disabled={!ready || busy}
            onChange={(event) => setNote(event.target.value)}
            onBlur={() => note !== (entry?.note ?? "") && send({ note })}
            rows={4}
            placeholder="想到什么写什么：谁可能是客户、顾虑在哪、要不要放弃"
            className="mt-1 w-full resize-y rounded-control border border-line-soft bg-bg px-2.5 py-1.5 text-ui-label leading-[1.7] text-ink placeholder:text-ink-4 disabled:opacity-50"
          />
        </label>
      </div>

      <div className="mt-5 border-t border-line-soft pt-4">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-ui-caption font-semibold text-ink-3">验证记录</h3>
          <button
            type="button"
            onClick={() => setAdding((v) => !v)}
            className="text-ui-caption font-semibold text-accent hover:underline"
          >
            {adding ? "取消" : "记一条"}
          </button>
        </div>

        {adding && (
          <div className="mt-3 grid gap-2.5 rounded-panel well px-3.5 py-3 sm:grid-cols-2">
            <label className="block">
              <span className="text-ui-caption text-ink-4">方法</span>
              <select
                value={form.method}
                onChange={(event) => setForm({ ...form, method: event.target.value })}
                className="mt-0.5 w-full rounded-control border border-line-soft bg-bg px-2 py-1 text-ui-label text-ink"
              >
                {VALIDATION_METHODS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              <label className="block">
                <span className="text-ui-caption text-ink-4">日期</span>
                <input
                  type="date"
                  value={form.date}
                  onChange={(event) => setForm({ ...form, date: event.target.value })}
                  className="mt-0.5 w-full rounded-control border border-line-soft bg-bg px-2 py-1 text-ui-label text-ink"
                />
              </label>
              <label className="block">
                <span className="text-ui-caption text-ink-4">接触人数</span>
                <input
                  type="number"
                  min={0}
                  value={form.contacts}
                  onChange={(event) => setForm({ ...form, contacts: Number(event.target.value) || 0 })}
                  className="mt-0.5 w-full rounded-control border border-line-soft bg-bg px-2 py-1 text-ui-label text-ink"
                />
              </label>
            </div>
            <label className="block sm:col-span-2">
              <span className="text-ui-caption text-ink-4">对方说了什么</span>
              <textarea
                value={form.feedback}
                onChange={(event) => setForm({ ...form, feedback: event.target.value })}
                rows={2}
                className="mt-0.5 w-full resize-y rounded-control border border-line-soft bg-bg px-2 py-1 text-ui-label leading-[1.7] text-ink"
              />
            </label>
            <label className="block sm:col-span-2">
              <span className="text-ui-caption text-ink-4">结果</span>
              <textarea
                value={form.result}
                onChange={(event) => setForm({ ...form, result: event.target.value })}
                rows={2}
                className="mt-0.5 w-full resize-y rounded-control border border-line-soft bg-bg px-2 py-1 text-ui-label leading-[1.7] text-ink"
              />
            </label>
            <label className="block">
              <span className="text-ui-caption text-ink-4">结论</span>
              <input
                value={form.decision}
                onChange={(event) => setForm({ ...form, decision: event.target.value })}
                placeholder="继续 / 调整 / 放弃"
                className="mt-0.5 w-full rounded-control border border-line-soft bg-bg px-2 py-1 text-ui-label text-ink"
              />
            </label>
            <label className="flex items-center gap-2 self-end pb-1 text-ui-caption text-ink-3">
              <input type="checkbox" checked={form.paid} onChange={(event) => setForm({ ...form, paid: event.target.checked })} />
              有人真的付了钱
            </label>
            <div className="sm:col-span-2">
              <button
                type="button"
                disabled={busy}
                onClick={addValidation}
                className="rounded-full bg-accent px-3.5 py-1.5 text-ui-caption font-semibold text-bg disabled:opacity-50"
              >
                保存这条记录
              </button>
            </div>
          </div>
        )}

        {entry && entry.validations.length > 0 ? (
          <ol className="mt-3 space-y-2.5">
            {[...entry.validations].reverse().map((record, index) => (
              <li key={`${record.createdAt}-${index}`} className="rounded-panel border border-line-soft px-3.5 py-2.5">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-ui-caption text-ink-4">
                  <span className="font-semibold text-ink-2">{record.method}</span>
                  <span>{record.date}</span>
                  {record.contacts > 0 && <span>接触 {record.contacts} 人</span>}
                  {record.paid && <span className="text-accent">有人付费</span>}
                  {record.decision && <span className="ml-auto font-semibold text-ink-2">{record.decision}</span>}
                </div>
                {record.feedback && <p className="mt-1.5 text-ui-caption leading-[1.75] text-ink-3">{record.feedback}</p>}
                {record.result && <p className="mt-1 text-ui-caption leading-[1.75] text-ink-2">{record.result}</p>}
              </li>
            ))}
          </ol>
        ) : (
          <p className="mt-2 text-ui-caption leading-[1.7] text-ink-4">还没有记录。验证过一条就记一条，自己看得见走过的路。</p>
        )}
      </div>
    </section>
  );
}
