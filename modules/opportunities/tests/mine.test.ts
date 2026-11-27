// 收藏与取消收藏的读写约定：取消收藏只翻掉 saved，备注、研究状态和验证记录是读者自己的
// 研究数据，留在原处；重新收藏后原样回来。「我的机会」列表只列 saved 的行。
import { tag } from "../../../tests/setup.ts";
import assert from "node:assert/strict";
import { after, test } from "node:test";
import { closeDb, sql } from "@onebizradar/backend/db";
import {
  appendValidation,
  getValidationRecordsForOpportunity,
  getUserEntry,
  getUserOpportunities,
  saveUserState,
} from "../backend/store.ts";

const KEY = `test-user-${tag()}`;
let opportunityId = 0;

async function newOpportunity(name: string): Promise<number> {
  const [row] = await sql<{ id: number }[]>`
    INSERT INTO opportunities (slug, name) VALUES (${`mine-${tag()}-${name}`}, ${name}) RETURNING id`;
  return Number(row!.id);
}

after(closeDb);

test("取消收藏保留研究记录，重新收藏后原样回来", async () => {
  opportunityId = await newOpportunity("取消收藏不丢记录");
  await saveUserState(KEY, opportunityId, { saved: true, note: "先看看定价", nextAction: "找五个店主聊聊" });
  await appendValidation(KEY, opportunityId, {
    date: "2026-11-28", method: "用户访谈", contacts: 5, feedback: "都说现在的对账太费时", paid: false,
    result: "两人愿意试用了", decision: "继续", note: "", createdAt: new Date().toISOString(),
  });

  const saved = await getUserEntry(KEY, opportunityId);
  assert.equal(saved?.saved, true);
  assert.equal((await getUserOpportunities(KEY)).length, 1);

  await saveUserState(KEY, opportunityId, { saved: false });
  const kept = await getUserEntry(KEY, opportunityId);
  assert.equal(kept?.saved, false, "取消收藏后条目还在，只是不再出现在列表里");
  assert.equal(kept?.note, "先看看定价");
  assert.equal(kept?.nextAction, "找五个店主聊聊");
  assert.equal(kept?.validations.length, 1, "验证记录不随取消收藏删除");
  assert.deepEqual(await getUserOpportunities(KEY), [], "列表只列收藏着的");
  assert.equal((await getValidationRecordsForOpportunity(opportunityId)).length, 1, "后台仍能看到这条验证记录");

  await saveUserState(KEY, opportunityId, { saved: true });
  const restored = (await getUserOpportunities(KEY)).find((e) => e.entry.opportunityId === opportunityId)?.entry;
  assert.equal(restored?.saved, true);
  assert.equal(restored?.note, "先看看定价");
  assert.equal(restored?.validations.length, 1, "重新收藏后验证记录原样回来");
});

test("对一个没收藏过的机会记验证，会连收藏一起建好", async () => {
  const id = await newOpportunity("验证先于收藏");
  await appendValidation(KEY, id, {
    date: "2026-11-28", method: "落地页测试", contacts: 40, feedback: "", paid: true,
    result: "收到 3 个预订", decision: "继续", note: "", createdAt: new Date().toISOString(),
  });
  const entry = await getUserEntry(KEY, id);
  assert.equal(entry?.saved, true, "记了验证的机会出现在我的列表里");
  assert.equal((await getUserOpportunities(KEY)).some((e) => e.entry.opportunityId === id), true);
});

test("取消收藏后再记验证，记录挂在原条目上，列表仍不出现", async () => {
  const id = await newOpportunity("取消后继续验证");
  await saveUserState(KEY, id, { saved: true });
  await saveUserState(KEY, id, { saved: false });
  await appendValidation(KEY, id, {
    date: "2026-11-28", method: "竞品和定价研究", contacts: 0, feedback: "", paid: false,
    result: "竞品都在 99 元/月以上", decision: "调整", note: "", createdAt: new Date().toISOString(),
  });
  const entry = await getUserEntry(KEY, id);
  assert.equal(entry?.saved, false, "取消状态不被一次验证翻回来");
  assert.equal(entry?.validations.length, 1);
  assert.deepEqual(await getUserOpportunities(KEY).then((all) => all.filter((e) => e.entry.opportunityId === id)), []);
});
