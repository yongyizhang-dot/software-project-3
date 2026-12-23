# 算法模块单元测试

本目录是 算法 模块的单元测试文件夹：用例源码、测试夹具（helpers）与测试结果记录都在这里。

## 内容

| 文件 | 说明 |
|---|---|
| run-all.mjs | 单元测试总入口：逐个运行 *.test.js 并汇总通过/失败组数 |
| 测试结果.md | 最近一次执行的结果记录（环境、命令、各组通过/失败数、覆盖点） |
| scoring.test.js | 一期六表计分与边界、E3 校验（10 组） |
| cdr-forms.test.js | CDR 知情者/受试者访谈卷完整性与跳转（2 组） |
| integration.test.js | 接入层门面、提交校验、NA 拦截、落库映射、uuid（6 组） |
| boundary.test.js | PSQI 各成分边界、FAQ NA/分档边界、MMSE 教育边界（3 组） |
| backend-mapping.test.js | toBackendScore / toScoreRow 映射（3 组） |
| examples.test.js | 六表计分结果样例重算一致（2 组） |
| versioning.test.js | scoring_version 历史留痕、重算、版本轨迹（2 组） |
| phase2.test.js | 二期 15 张量表（7 组） |
| helpers.js | 测试夹具：loadSchema / buildResponse / score / metric / ruleValue / mmseAll / mocaValues |

## 运行

    cd 算法
    node 单元测试/run-all.mjs        # 全量：8 个测试文件、35 组用例
    node 单元测试/scoring.test.js    # 单个测试文件
    node tools/validate-all.js        # 23 份配置 E3 校验（配套自检）

也可用 npm（package.json 的 test 脚本已指向本目录）。

## 约定

- 新增量表：在本目录新增或补充 *.test.js（覆盖满分、零分、边界、NA），并在 测试结果.md 的覆盖表登记；
- 测试结果每次变更后重新运行 run-all.mjs 并更新 测试结果.md（日期 + 数据）；
- 测试源码不引用外层固定路径（用 import.meta.url 相对定位），整体移动该目录不影响运行。
