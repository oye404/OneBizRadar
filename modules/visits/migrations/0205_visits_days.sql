-- 每日访问总量：每天一行，pv 只增不减，长期保留（行数以天计，体量可忽略）。
CREATE TABLE IF NOT EXISTS visits_days (
  day date PRIMARY KEY,
  pv bigint NOT NULL
);
