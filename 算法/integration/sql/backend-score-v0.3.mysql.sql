-- 后端 MySQL score 表 v0.3 增量（与《数据与接口约定 v0.3》对齐）
-- 对应 算法/integration/index.js 的 toBackendScore(score) 输出。
-- 原有 v0.2 字段：uuid / response_uuid / total_score / result_level / item_scores / scoring_version / calculate_time
-- 说明：后端 init_database.sql 的 score 表为 MySQL；本文件只做 ALTER，不重建表。
-- 建议先备份；若 response_uuid 上的 UNIQUE 索引名不同，请按 SHOW INDEX FROM score 结果调整。

-- 1) v0.3 新增列
ALTER TABLE score ADD COLUMN case_key VARCHAR(120) NULL COMMENT '病例分组键（CDR 三卷共用）';
ALTER TABLE score ADD COLUMN form_id VARCHAR(50) NULL COMMENT '量表 form_id';
ALTER TABLE score ADD COLUMN form_version INT NULL COMMENT '量表配置版本';
ALTER TABLE score ADD COLUMN metrics_json JSON NULL COMMENT '指标数组 [{key,label,value,unit,primary}]';
ALTER TABLE score ADD COLUMN grade_json JSON NULL COMMENT '参考分级 {text,abnormal,node,...}';
ALTER TABLE score ADD COLUMN detail_json JSON NULL COMMENT '逐条目+逐规则留痕';
ALTER TABLE score ADD COLUMN inputs_json JSON NULL COMMENT '参与计分的答卷 uuid 数组';
ALTER TABLE score ADD COLUMN na_count INT NOT NULL DEFAULT 0 COMMENT '不适用条目数';
ALTER TABLE score ADD COLUMN skipped_count INT NOT NULL DEFAULT 0 COMMENT '跳过条目数';
ALTER TABLE score ADD COLUMN evaluable_count INT NOT NULL DEFAULT 0 COMMENT '已评条目数';
CREATE INDEX idx_score_case ON score (case_key);

-- 2) 支持"同一答卷 + 不同 scoring_version"的历史留痕（append-only）
--    原 v0.2：response_uuid 唯一（一对一）。改为 (response_uuid, scoring_version) 唯一。
--    若暂不做历史，可跳过这两句，保留原唯一约束（重算时覆盖旧行）。
ALTER TABLE score DROP INDEX response_uuid;
ALTER TABLE score ADD UNIQUE KEY uq_score_response_version (response_uuid, scoring_version);

-- 3) 常用查询：某受试者的各量表主指标（MySQL 8 JSON_TABLE）
-- SELECT s.form_id, JSON_UNQUOTE(JSON_EXTRACT(m.value, '$.label')) AS label,
--        JSON_EXTRACT(m.value, '$.value') AS value, s.result_level, s.calculate_time
-- FROM score s, JSON_TABLE(s.metrics_json, '$[*]' COLUMNS (
--   label VARCHAR(100) PATH '$.label', value DECIMAL(10,2) PATH '$.value', is_primary TINYINT PATH '$.primary'
-- )) m
-- WHERE s.deleted = 0 ORDER BY s.calculate_time DESC;

-- 4) CDR 三卷：一次评定三条 response 归到同一 case_key，score 取医生评分卷的 response_uuid；
--    三份答卷 uuid 记录在 inputs_json。
