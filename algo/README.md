# 算法模块交付：量表计分引擎

老年痴呆症量表输入系统（第 5 组）算法分工的交付物。包含：一期量表清单、六张量表的计分规则表、SCD 与 MMSE 计分说明、量表配置（JSON）、计分引擎实现与单元测试。

## 1. 交付清单与文档要求对照

| 大纲/方案里的要求 | 本目录对应文件 | 状态 |
|---|---|---|
| 确定一期量表清单 | docs/01-一期量表清单.md | 完成 |
| 整理六张量表的计分规则表（含反序、NA、教育年限分档） | docs/02-计分规则表.md | 完成 |
| 完成 SCD 与 MMSE 的计分说明和界值表 | docs/03-SCD与MMSE计分说明.md | 完成 |
| 把六张量表的纸质分值规则抄成配置草稿 | schemas/*.json（8 份：六张表 + CDR 两卷） | 完成 |
| 实现计分引擎（从 MMSE 开始，CDR 最后） | src/*.js | 完成 |
| 单元测试 | test/scoring.test.js（10 组用例全部通过） | 完成 |
| 计分服务 + 规则配置表交付 | 本目录整体 | 完成 |

## 2. 目录结构

    algo/
      README.md                  本说明
      package.json               脚本入口（test / validate / demo）
      src/
        index.js                 对外导出
        score.js                 计分引擎（条目分 -> 规则 -> 指标 -> 分级）
        validate.js              配置校验（对应 E3）
        plugins.js               具名插件（PSQI 睡眠效率、CDR 整体评分）
        education.js             教育年限 -> 教育程度 映射
      schemas/                   8 份量表配置
        scd_q9.json  mmse.json  moca_b.json  cdr.json
        cdr_informant.json  cdr_patient.json  faq.json  psqi.json
      test/
        helpers.js               测试脚手架（构造答卷、按目标总分造 MoCA-B 答卷）
        scoring.test.js          10 组单元测试
      tools/
        validate-all.js          启动期配置自检
        demo.js                  端到端演示（SCD-Q9 + MMSE）
      docs/
        01-一期量表清单.md
        02-计分规则表.md
        03-SCD与MMSE计分说明.md
        04-配置与接口说明.md
        05-测试与验收.md

## 3. 快速开始

要求 Node.js >= 18（无第三方依赖）。

    cd algo
    node tools/validate-all.js   # 校验全部配置（E3）
    node test/scoring.test.js    # 运行单元测试（10 组）
    node tools/demo.js           # 端到端演示，打印 SCD-Q9 与 MMSE 的计分结果

注意：若在受限沙箱里运行，node --test 目录模式会因创建子进程被拦截（spawn EPERM），请直接用上面的单文件方式运行；普通开发机两种方式都可以。

## 4. 设计要点

1. **纯函数计分**：scoreResponse(答卷, 配置, 受试者) 返回结果对象；同一答卷 + 同一配置版本结果稳定，可重算、可追溯。
2. **声明式规则 + 白名单插件**：加总、平均、计数分档、分档分级都由配置表达；只有 PSQI 睡眠效率与 CDR 整体评分用具名插件，配置里只出现函数名，不允许写代码。
3. **NA 与 skipped 分开**：不适用（na）不计分、不计入可评条目数；跳过的题（skipped）同样不计分但不污染 NA 统计；NA 只在手册允许的量表开放（一期仅 FAQ）。
4. **教育分层双通道**：MMSE 按教育年限（0 / 1-6 / >6 年），MoCA-B 按教育程度（文盲/小学/中学/大学）；缺失教育信息时输出"缺少教育信息，未给出参考分级"，不默认取值。
5. **只算分不诊断**：输出最远到"手册参考分级"，不做跨量表合成分、不做诊断结论。

## 5. 新增一张量表（二期接入方式）

1. 复制 docs/02-计分规则表.md 的模板，填入该表的条目、分值、分档与手册出处；
2. 写一份 schemas/xxx.json（参照现有配置，条目 -> 规则 -> 指标 -> cutoff）；
3. 若规则只能算不能配（新的公式或整体评分），在 src/plugins.js 注册一个函数名并在配置里引用；
4. 在 test/scoring.test.js 增加一组用例（满分、零分、边界、NA），跑通后交给前端与测试。

## 6. 版本

- v0.3.0（2026-12-02）：首个算法交付版本，六张量表配置 + 引擎 + 测试 + 文档。
- 配置里的 version 与 scoring.version 独立递增：条目/选项变更升 version，计分规则变更升 scoring.version，历史分数按 scoring_version 可追溯。
