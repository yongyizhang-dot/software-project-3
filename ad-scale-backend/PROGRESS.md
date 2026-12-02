# 项目进度说明（PROGRESS.md）

> 项目：AD临床前期SCD人群筛查量表系统 —— 后端部分
> 最后更新：2026-12-02
> 技术栈：Spring Boot 3.4.0 + Spring Data JDBC + MySQL 8.0 + JWT (jjwt)
> 代码位置：本目录 `ad-scale-backend/`

---

## 一、总体进度一览

| 阶段 | 任务 | 状态 |
|------|------|------|
| 1 | 本地环境确认（JDK 27 / MySQL 8.0 / Gradle Wrapper） | ✅ 完成 |
| 2 | 创建数据库 `dementia_scale_system` | ✅ 完成 |
| 3 | 按《数据与接口约定 v0.2》重构数据库表（7张核心表） | ✅ 完成 |
| 4 | Spring Boot 项目初始化并连通 MySQL | ✅ 完成 |
| 5 | 基础 CRUD 接口（医院/用户/受试者/评估记录） | ✅ 完成 |
| 6 | 量表配置驱动模块（FormSchema，JSON 配置） | ✅ 完成 |
| 7 | 答卷录入接口（Response，client_uuid 幂等判重） | ✅ 完成 |
| 8 | 计分结果接口（Score，含 scoring_version） | ✅ 框架完成，算分逻辑待算法同学规则 |
| 9 | JWT 登录鉴权（/api/auth/login） | ✅ 完成 |
| 10 | 请求拦截器强制校验 Token + 医院数据隔离 | ⏳ 未开始 |
| 11 | 数据导出/导入合并（JSON 文件） | ⏳ 未开始 |
| 12 | Postman 接口测试 | 🔶 进行中（登录已通过，新增患者曾报 500，已修复待复测） |
| 13 | 推送到 GitHub 仓库 | ⏸ 暂停（本机当前无法直连 github.com，见文末） |

---

## 二、数据库设计（已建表）

库名：`dementia_scale_system`，全部业务表带 `deleted` 逻辑删除标记。

| 表名 | 主键 | 说明 |
|------|------|------|
| sys_hospital | id (自增) | 医院；hospital_code 唯一 |
| sys_user | id (自增) | 账号；role: 1超管/2医院管理员/3医生 |
| subject | uuid (VARCHAR36) | 受试者档案（原 patient 表已被它替代） |
| assessment_record | uuid | 一次评估（基线/随访），关联 subject |
| form_schema | id | **量表配置**：config_json + scoring_rules（JSON列） |
| response | uuid (=client_uuid) | 答卷；answers JSON，每条答案 state ∈ ANSWERED/NA/SKIPPED |
| score | uuid | 计分结果；与 response 一对一，存总分/分级/条目明细/规则版本 |

初始数据（已插入）：
- 管理员账号：`admin / admin123`（role=1）
- 5 份量表配置占位：MMSE、HAMD、HAMA、CDR、GDS（scoring_version=v1.0）

建表脚本：`init_database.sql`（整跑会因旧表冲突报错，建议逐条执行或先 DROP 旧表）
种子数据脚本：`seed_data.py`（需 python + mysql-connector-python，直接 INSERT 更可靠）

⚠️ 遗留：早期建的 `patient` 表已废弃未删，后续确认后 `DROP TABLE patient;`

---

## 三、API 接口清单（服务端口 8080）

| 方法 | 路径 | 功能 | 备注 |
|------|------|------|------|
| POST | /api/auth/login | 登录取 JWT | body: {username, password} |
| GET/POST | /api/hospitals | 医院列表/新增 | |
| GET | /api/subjects?hospitalId=1 | 受试者列表 | 支持按医院过滤 |
| GET | /api/subjects/{uuid} | 受试者详情 | |
| POST | /api/subjects | 新增受试者 | uuid 可不传，后端自动生成（已修复） |
| PUT | /api/subjects/{uuid} | 修改受试者 | |
| GET | /api/assessments?hospitalId= / ?subjectUuid= | 评估列表 | |
| POST | /api/assessments | 新建评估 | |
| GET | /api/form-schemas | 量表配置列表 | |
| GET | /api/form-schemas/code/MMSE | 按编码取完整配置 | 前端渲染表单用 |
| POST/PUT | /api/form-schemas(/{id}) | 新增/更新量表配置 | 加新量表=加一份JSON |
| GET | /api/responses?assessmentUuid=x | 某次评估的全部答卷 | |
| POST | /api/responses | 提交答卷 | 按 uuid 幂等：重复提交=更新 |
| GET | /api/scores/response/{uuid} | 查某答卷的分数 | |
| POST | /api/scores/calculate/{responseUuid} | 自动算分 | **占位实现，待算法规则** |

返回格式目前为裸 JSON（实体对象），统一 code/message/data 包装格式待与前端确认后加上。

---

## 四、代码结构

```
src/main/java/com/ad/scale/
├── ScaleSystemApplication.java     # 启动类
├── config/WebConfig.java           # CORS 跨域配置（前端联调用）
├── model/      BaseEntity, Hospital, User, Subject,
│               AssessmentRecord, FormSchema, Response, Score
├── repository/ 7个 Repository（Spring Data JDBC，@Query 注解 SQL）
├── service/    AuthService, HospitalService, SubjectService,
│               AssessmentService, FormSchemaService,
│               ResponseService, ScoreService
├── controller/ AuthController, HospitalController, SubjectController,
│               AssessmentController, FormSchemaController,
│               ResponseController, ScoreController
└── util/JwtUtil.java               # HS256 签发/解析，密钥硬编码（作业可接受）
```

注意：**未使用 Lombok**（Lombok 与 JDK 27 不兼容，实体类手写 getter/setter）。

---

## 五、如何在本机运行

前提：MySQL 8.0 服务已启动，root 密码正确。

```powershell
# 1. 进入项目目录
cd ad-scale-backend

# 2. 配置 application.properties（该文件被 .gitignore 排除，需自己建）
#    参考 src/main/resources/application-example.properties，改数据库密码

# 3. 首次需建库建表（用 Workbench 粘贴 init_database.sql 逐段执行，或跑 seed_data.py）

# 4. 启动（JAVA_HOME 指向 D:\java\jdk-27）
$env:JAVA_HOME = "D:\java\jdk-27"
.\gradlew.bat bootRun

# 看到 "Started ScaleSystemApplication" 即成功，浏览器访问 http://localhost:8080
```

停止服务：在运行窗口按 Ctrl+C，或 PowerShell 执行：
```powershell
$p = (Get-NetTCPConnection -LocalPort 8080 -ErrorAction SilentlyContinue).OwningProcess; if ($p) { Stop-Process -Id $p -Force }
```

