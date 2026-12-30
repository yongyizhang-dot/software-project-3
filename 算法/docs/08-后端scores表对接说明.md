# 后端 scores 表对接说明（v0.3 落库映射）

对应《周记》第 5 周算法任务"计分结果对接后端 scores 表"。算法侧提供**字段映射、映射函数、SQL 与样例**；后端按本说明执行 SQL 并接收字段即可落库。

## 1. 结论：计分在前端/算法侧完成，后端只存结果

单机离线是需求硬约束（需求 6 非功能、AC-7），计分引擎已在 uni-app 内跑通（前端 lib/scoring 与 算法/src 逐字一致）。建议**后端不再实现算分**（ScoreService.calculateScore 的占位可保留或改调前端结果），只负责接收并保存结果，避免"两套算分"不一致。若后端必须自算，需把 算法/src 的规则原语移植 Java（sum/mean/band/product/formula + PSQI 睡眠效率 + CDR 整体评分），见 docs/07。

## 2. 字段映射（算法 Score -> 后端 Score 模型 -> MySQL score 表）

| 算法 Score 字段 | 后端 Java 字段（camelCase） | MySQL score 列（snake_case） | 说明 |
|---|---|---|---|
| score_uuid | uuid | uuid | 主键 |
| response_uuid | responseUuid | response_uuid | 单卷 = 该卷 uuid；CDR = 医生评分卷 cdr_rating 的 uuid |
| primary metric.value | totalScore | total_score | 主指标（CDR 为 global CDR） |
| grade.text | resultLevel | result_level | 分级文本 |
| detail[] | itemScores | item_scores | JSON 字符串（逐条目+逐规则留痕） |
| scoring_version | scoringVersion | scoring_version | 规则版本 |
| computed_at | calculateTime | calculate_time | 计分时间 |
| case_key | caseKey | case_key（v0.3 新增） | CDR 三卷共用 |
| form_id / form_version | formId / formVersion | form_id / form_version（新增） | 量表与配置版本 |
| metrics[] | metricsJson | metrics_json（新增） | 多指标（CDR 有 global 与 sb） |
| grade | gradeJson | grade_json（新增） | 完整分级对象（abnormal/node/caveat） |
| detail[] | detailJson | detail_json（新增） | 明细（与 itemScores 同源，保留两列兼容） |
| na_count / skipped_count / evaluable_count | naCount / skippedCount / evaluableCount | na_count / skipped_count / evaluable_count（新增） | NA/跳过/已评条目数 |
| inputs[] | inputsJson | inputs_json（新增） | 参与计分的答卷 uuid |

对应实现：算法/integration/index.js 的 toBackendScore(score) 直接输出上述对象（v0.2 原有 7 字段 + v0.3 增量字段）。
对应 SQL：算法/integration/sql/backend-score-v0.3.mysql.sql（ALTER score 表，MySQL 8）。

## 3. 后端需要做的三件事

1. 执行 算法/integration/sql/backend-score-v0.3.mysql.sql（加列、case_key 索引、把 response_uuid 唯一改为 (response_uuid, scoring_version) 唯一以支持历史多版本）；
2. 在 后端/src/main/java/com/ad/scale/model/Score.java 补上 caseKey / formId / formVersion / metricsJson / gradeJson / detailJson / inputsJson / naCount / skippedCount / evaluableCount 字段与 getter/setter；
3. POST /api/scores 接收 toBackendScore(score) 的 JSON（字段名已是后端 camelCase），或让 ScoreController 多接受这些字段后直接 save。原 ScoreService.calculateScore 的占位逻辑改用「前端随答卷提交的 score」或留待 Java 移植。

## 4. CDR 三卷的落库约定

- 一份 CDR 评定 = 3 条 response（知情者卷 cdr_informant / 受试者卷 cdr_patient / 医生评分卷 cdr_rating），三份的 case_key 相同（如 subject_uuid + ':cdr:' + 日期）；
- score 的 response_uuid 用 cdr_rating 的 uuid；三份答卷 uuid 记入 inputs[]（建议后端加 inputs_json 列）；
- score 的 metrics 有两条：global（primary）与 sb；total_score 存 global（0-3），sb 可从 metrics_json 取。

## 5. 历史与重算（scoring_version 可追溯）

- 追加式历史：算法/integration/history.js（appendScore / scoresOf / latestScore / needsRescore / versionTrail / rescoreResponse），不覆盖旧分数；
- 规则版本升级：改 scoring.version 后 needsRescore() 为 true，重算追加新版本行；score 唯一键改为 (response_uuid, scoring_version) 后即可同时保留；
- 前端本地 db.js 目前是"同答卷重算即替换"（一期口径）；如需展示历史版本，可按 history.js 改造。

## 6. 验收自测

- node 单元测试/backend-mapping.test.js：验证 toBackendScore 输出 v0.2 七字段 + v0.3 增量、CDR 三卷 responseUuid 取评分卷、metrics 两条指标；
- 六表样例见 examples/*.json 与 docs/09。


## 7. 算法侧 HTTP 计分服务（2026-12-30 补充）

- 新增 ¤算法/integration/server.js¤（ESM，端口 3001，¤PORT¤ 可覆盖）：GET /api/forms、GET /api/forms/:formId、POST /api/score（{formId,response,subject}）、POST /api/score-case（{formId,responses,subject}）、GET /api/health；返回 ¤toScoreRow(score, subject.uuid)¤（本地 SQLite v0.3 行）。
- 与后端 ¤ScoringClient¤ 的 4 个调用一一对应；启动：¤cd 算法 && node integration/server.js¤（后端注释里写的启动方式）。
- 后端 ¤后端/scoring-service/server.js¤ 里的 ¤require('../integration/index.js')¤ 指向不存在的 ¤后端/integration¤（问题清单 后端#3）——可直接改用 算法/integration/server.js，或把该 require 改为 ¤../../算法/integration/index.js¤（注意 算法 为 ESM，CommonJS 需 Node 22.12+ 的 require(esm) 或改 dynamic import）。
- 冒烟结果：23 forms；SCD 6.5；CDR global=1 / sb=5；空答卷 400 Validation failed。
