-- 每日去重访客：匿名访客编号（浏览器本地生成，无 IP、无 Cookie）在北京日里只占一行。
CREATE TABLE IF NOT EXISTS visits_visitors (
  day date NOT NULL,
  visitor text NOT NULL,
  PRIMARY KEY (day, visitor)
);
