-- 每日逐页访问量：热门页面排行从它按范围汇总；明细行按保留策略清理。
CREATE TABLE IF NOT EXISTS visits_pages (
  day date NOT NULL,
  path text NOT NULL,
  pv bigint NOT NULL,
  PRIMARY KEY (day, path)
);
