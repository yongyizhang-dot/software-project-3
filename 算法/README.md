# 算法模块交付：量表计分引擎（v1.0，冻结）

老年痴呆症量表输入系统（第 5 组）算法分工的全部交付：一期六表 + 二期 15 表的配置、计分引擎、接入层、样例、测试与文档。

## 1. 快速开始（Node.js >= 18，零第三方依赖）

    cd 算法
    node tools/validate-all.js   # 23 份配置 E3 校验
    node 单元测试/scoring.test.js    # 8 个测试文件、35 组用例（逐个运行，见 package.json 的 test 脚本）
    node tools/e2e-demo.js       # 端到端：建档 -> 录入 -> 计分 -> SQLite -> 回读
    node tools/make-examples.js  # 重生成六表计分结果样例 examples/
    node tools/build-schemas-js.js   # 改 schemas/*.json 后重新内联 integration/schemas.js
    node tools/check-frontend-sync.js  # 前端 lib/scoring 与算法侧一致性校验（npm run sync:check）
    node integration/server.js      # 启动 HTTP 计分服务（端口 3001，供后端 ScoringClient 调用）

## 2. 目录结构（简）

    算法/
      src/              计分引擎核心（纯 ESM，浏览器/uni-app/Node 通用）
        index.js          对外导出
        score.js          条目分 -> 规则（sum/mean/band/product/formula）-> 指标 -> 参考分级
        validate.js       配置校验（E3：item_id 重复、规则引用、band 无上界、未注册插件...）
        plugins.js        白名单插件：psqi.sleep_efficiency / cdr.global / edinburgh.index
        education.js      教育年限 -> 教育程度（文盲/小学/中学/大学）映射
        uuid.js           跨环境 uuid（globalThis.crypto + 降级）
      schemas/          23 份量表配置（一期 8 + 二期 15）
      integration/      给前端/后端用的接入层（含 server.js HTTP 计分服务）
        index.js          createScoring（listForms/getSchema/checkResponse/score/scoreCase/validateAll）
                          + toScoreRow（本地 SQLite v0.3）+ toBackendScore（后端 score 表映射）
        schemas.js        配置内联产物（build-schemas-js.js 生成，勿手改）
        history.js        追加式计分历史：appendScore/scoresOf/latestScore/needsRescore/versionTrail/rescoreResponse
        sql/scores.sql             本地 SQLite 建表（scores v0.3）
        sql/backend-score-v0.3.mysql.sql   后端 MySQL score 表增量
        README.md         前端/后端接入说明
      examples/         六表计分结果样例（scd_q9/mmse/moca_b/faq/psqi/cdr.json）
      单元测试/             8 个测试文件、35 组用例
      tools/            validate-all / demo / e2e-demo / make-examples / build-schemas-js / build-phase2-schemas
      docs/             01-12 文档（见下）
      README.md   package.json   周记-第4周-算法.md   周记-第5周-算法.md

## 3. 文档索引（docs/）

| 文件 | 内容 |
|---|---|
| 01-一期量表清单.md | 一期 6 张表、依据、二期清单、砍表预案 |
| 02-计分规则表.md | 六表逐条规则、边界口径、手册出处 |
| 03-SCD与MMSE计分说明.md | SCD/MMSE 计分说明与界值表 |
| 04-配置与接口说明.md | FormSchema v0.3 字段与 Score 结构 |
| 05-测试与验收.md | 测试与 AC 对应（原有 18 组 + 增补记录） |
| 06-M3计分引擎设计说明书.md | 设计期 M3 章节 |
| 07-配置格式v0.3变更提案.md | v0.3 六处增量、迁移、决策点 |
| 08-后端scores表对接说明.md | toBackendScore 映射、CDR 三卷、历史版本、SQL |
| 09-六表计分结果样例.md | examples 六个样例的输入与期望结果 |
| 10-二期量表接入清单.md | 二期 15 表清单、引擎扩展原语、暂定口径 |
| 11-最终冻结与质量说明.md | 第 5-8 周完成对照、35 组测试、冻结政策 |
| 12-代码结构说明.md | 算法目录代码结构、模块职责、数据流与扩展指引 |
| 13-二期口径确认单.md | 二期 4 项暂定口径确认表（待组长/测试签） |
| 14-一期六表核对清单对齐报告.md | 一期六表与 AD量表核对清单逐条对齐结论 |

## 4. 本期新增（12/23）

- **后端 scores 表落库映射**：integration/index.js 的 toBackendScore + integration/sql/backend-score-v0.3.mysql.sql + docs/08 + 单元测试/backend-mapping.test.js（3 组）；
- **六表计分结果样例**：examples/*.json + tools/make-examples.js + docs/09 + 单元测试/examples.test.js（2 组）；
- **边界回归**：单元测试/boundary.test.js（3 组：PSQI 各成分边界、FAQ NA/分档、MMSE 教育边界）；
- **scoring_version 可追溯**：integration/history.js + 单元测试/versioning.test.js（2 组：旧分数保留、重算追加、版本轨迹、CDR case_key 分组）；
- **二期量表 15 份**：gds、hamd、hama、ess、rbdsq、ecog、adas_cog、logic_memory、vft、stt、mes、bnt、avlt_h、npi、handedness；引擎新增 product 原语、cutoff.by=age_years、edinburgh.index 插件；单元测试/phase2.test.js（7 组）；docs/10；
- **冻结**：v1.0.0，23 份配置、35 组测试全通过；docs/11 记录冻结政策。

## 5. 设计要点（不变）

1. 纯函数计分；2. 声明式规则 + 白名单插件；3. NA 与 skipped 分开；4. 教育/年龄分层；5. 跨环境（无 Node 内置依赖）；6. 只算分不诊断。

文档只保留 Markdown（不提交 Word 生成件）。
