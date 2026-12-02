# AD临床前期SCD人群筛查量表系统 - 后端重构设计

## 一、数据库表结构（基于 v0.2 接口约定）

### 1. sys_hospital (医院表)
- id BIGINT PK AUTO_INCREMENT
- hospital_code VARCHAR(50) UNIQUE  -- 医院代号
- hospital_name VARCHAR(100)
- address VARCHAR(255)
- create_time DATETIME
- update_time DATETIME
- deleted INT DEFAULT 0

### 2. sys_user (用户表)
- id BIGINT PK AUTO_INCREMENT
- hospital_id BIGINT FK
- username VARCHAR(50) UNIQUE
- password VARCHAR(255)
- real_name VARCHAR(50)
- role INT (1-超级管理员, 2-医院管理员, 3-医生录入员)
- phone VARCHAR(20)
- create_time DATETIME
- update_time DATETIME
- deleted INT DEFAULT 0

### 3. subject (受试者/患者表 - 对应原 patient)
- uuid VARCHAR(36) PK  -- UUID标识
- hospital_id BIGINT FK
- patient_no VARCHAR(50)  -- 病历号
- name VARCHAR(100)
- gender INT (1-男, 2-女)
- birth_date DATE
- education_years INT  -- 受教育年限（影响MMSE等参考分档）
- occupation VARCHAR(100)
- marriage INT
- phone VARCHAR(20)
- address VARCHAR(255)
- family_dementia INT (0-无, 1-有)
- create_time DATETIME
- update_time DATETIME
- deleted INT DEFAULT 0

### 4. assessment_record (评估主记录表)
- uuid VARCHAR(36) PK
- subject_uuid VARCHAR(36) FK
- doctor_id BIGINT FK
- hospital_id BIGINT FK
- assess_time DATETIME
- assess_type INT (1-基线期, 2-随访期)
- follow_up_date DATE
- remark TEXT
- create_time DATETIME
- update_time DATETIME
- deleted INT DEFAULT 0

### 5. form_schema (量表配置表 - 核心创新)
- id BIGINT PK AUTO_INCREMENT
- scale_code VARCHAR(50) UNIQUE  -- 如 MMSE, HAMD, CDR
- scale_name VARCHAR(100)
- config_json JSON  -- 完整量表配置（条目、选项、计分方式、跳转规则）
- scoring_rules JSON  -- 计分规则（总分计算、分级阈值）
- scoring_version VARCHAR(20)  -- 规则版本
- create_time DATETIME
- update_time DATETIME
- deleted INT DEFAULT 0

### 6. response (答卷表 - 核心)
- uuid VARCHAR(36) PK  -- client_uuid，由客户端生成，幂等判重用
- assessment_record_uuid VARCHAR(36) FK
- form_schema_id BIGINT FK
- submitted_by BIGINT FK  -- 录入医生
- submit_time DATETIME
- responses JSON  -- 答卷内容（每条答案含 state: ANSWERED/NA/SKIPPED）
- create_time DATETIME
- update_time DATETIME
- deleted INT DEFAULT 0

### 7. score (计分结果表 - 核心)
- uuid VARCHAR(36) PK
- response_uuid VARCHAR(36) FK UNIQUE
- total_score DECIMAL(10,1)  -- 总分（整数或一位小数）
- result_level VARCHAR(50)  -- 参考分级文本
- item_scores JSON  -- 条目分明细
- scoring_version VARCHAR(20)
- calculate_time DATETIME
- create_time DATETIME
- update_time DATETIME
- deleted INT DEFAULT 0

---

## 二、API 接口设计

### 认证
- POST /api/auth/login - 登录
- POST /api/auth/logout - 登出

### 医院管理
- GET /api/hospitals - 列表
- POST /api/hospitals - 新增
- PUT /api/hospitals/{id} - 更新
- DELETE /api/hospitals/{id} - 逻辑删除

### 用户管理
- GET /api/users - 列表
- POST /api/users - 新增
- PUT /api/users/{id} - 更新
- DELETE /api/users/{id} - 逻辑删除

### 受试者管理
- GET /api/subjects - 列表（支持按hospital_id过滤）
- GET /api/subjects/{uuid} - 详情
- POST /api/subjects - 新增
- PUT /api/subjects/{uuid} - 更新
- DELETE /api/subjects/{uuid} - 逻辑删除

### 评估记录
- GET /api/assessments - 列表（支持按subject_uuid过滤）
- GET /api/assessments/{uuid} - 详情
- POST /api/assessments - 新增
- DELETE /api/assessments/{uuid} - 逻辑删除

### 量表配置管理
- GET /api/form-schemas - 列表
- GET /api/form-schemas/{id} - 详情（含config_json）
- POST /api/form-schemas - 新增配置
- PUT /api/form-schemas/{id} - 更新配置
- DELETE /api/form-schemas/{id} - 逻辑删除

### 答卷管理
- GET /api/responses - 列表（支持按assessment_record_uuid过滤）
- GET /api/responses/{uuid} - 详情
- POST /api/responses - 新增答卷（幂等：按client_uuid判重）
- PUT /api/responses/{uuid} - 更新答卷
- DELETE /api/responses/{uuid} - 逻辑删除

### 计分结果管理
- GET /api/scores - 列表
- GET /api/scores/{uuid} - 详情
- POST /api/scores - 新增计分结果
- POST /api/scores/calculate/{response_uuid} - 自动算分
- DELETE /api/scores/{uuid} - 逻辑删除

### 数据导出/导入
- POST /api/data/export - 导出JSON文件（按hospital_id）
- POST /api/data/import - 导入JSON文件并合并

---

## 三、FormSchema JSON 配置样例

```json
{
  "scale_code": "MMSE",
  "scale_name": "Mini-Mental State Examination",
  "items": [
    {
      "item_id": "ORIENTATION_TIME_1",
      "item_text": "现在是哪一年？",
      "type": "single_choice",
      "options": [
        {"value": 1, "text": "正确"},
        {"value": 0, "text": "错误"}
      ],
      "scoring": {"max_score": 1, "method": "direct"}
    }
  ],
  "scoring_rules": {
    "total_method": "sum",
    "education_adjustment": {
      "<=6_years": {"cutoff_mild": 17, "cutoff_severe": 12},
      ">6_years": {"cutoff_mild": 24, "cutoff_severe": 18}
    },
    "levels": [
      {"min": 25, "label": "正常"},
      {"min": 20, "label": "轻度认知障碍"},
      {"min": 0, "label": "重度认知障碍"}
    ]
  }
}
```

## 四、Response 答卷结构

```json
{
  "uuid": "550e8400-e29b-41d4-a716-446655440000",
  "responses": [
    {
      "item_id": "ORIENTATION_TIME_1",
      "value": 1,
      "state": "ANSWERED"
    },
    {
      "item_id": "ORIENTATION_TIME_2",
      "value": null,
      "state": "NA"
    },
    {
      "item_id": "ATTENTION_CALC",
      "value": null,
      "state": "SKIPPED"
    }
  ]
}
```

**state 三值约束：**
- ANSWERED: 已作答
- NA: 无法评定（不允许存成 0 分！）
- SKIPPED: 跳过
