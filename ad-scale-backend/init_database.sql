-- AD临床前期SCD人群筛查量表系统 - 数据库初始化脚本
-- 基于《数据与接口约定-v0.2》和《需求分析文档-v2.1》重构

USE dementia_scale_system;

-- 1. 医院表
CREATE TABLE IF NOT EXISTS sys_hospital (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    hospital_code VARCHAR(50) UNIQUE NOT NULL COMMENT '医院代号',
    hospital_name VARCHAR(100) NOT NULL COMMENT '医院名称',
    address VARCHAR(255) COMMENT '地址',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted INT DEFAULT 0 COMMENT '逻辑删除: 0-未删除, 1-已删除'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. 用户表
CREATE TABLE IF NOT EXISTS sys_user (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    hospital_id BIGINT COMMENT '所属医院ID',
    username VARCHAR(50) UNIQUE NOT NULL COMMENT '账号',
    password VARCHAR(255) NOT NULL COMMENT '加密密码',
    real_name VARCHAR(50) COMMENT '真实姓名',
    role INT NOT NULL DEFAULT 3 COMMENT '角色: 1-超级管理员, 2-医院管理员, 3-医生录入员',
    phone VARCHAR(20) COMMENT '联系电话',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted INT DEFAULT 0 COMMENT '逻辑删除: 0-未删除, 1-已删除',
    FOREIGN KEY (hospital_id) REFERENCES sys_hospital(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. 受试者/患者表（UUID标识）
CREATE TABLE IF NOT EXISTS subject (
    uuid VARCHAR(36) PRIMARY KEY COMMENT 'UUID标识符',
    hospital_id BIGINT NOT NULL COMMENT '所属医院ID',
    patient_no VARCHAR(50) COMMENT '病历号',
    name VARCHAR(100) NOT NULL COMMENT '姓名',
    gender INT COMMENT '性别: 1-男, 2-女',
    birth_date DATE COMMENT '出生日期',
    education_years INT COMMENT '受教育年限（影响MMSE等参考分档）',
    occupation VARCHAR(100) COMMENT '职业',
    marriage INT COMMENT '婚姻状态: 1-未婚, 2-已婚, 3-离异, 4-丧偶',
    phone VARCHAR(20) COMMENT '联系电话',
    address VARCHAR(255) COMMENT '住址',
    family_dementia INT COMMENT '痴呆家族史: 0-无, 1-有',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted INT DEFAULT 0 COMMENT '逻辑删除: 0-未删除, 1-已删除',
    FOREIGN KEY (hospital_id) REFERENCES sys_hospital(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. 评估主记录表（UUID标识）
CREATE TABLE IF NOT EXISTS assessment_record (
    uuid VARCHAR(36) PRIMARY KEY COMMENT 'UUID标识符',
    subject_uuid VARCHAR(36) NOT NULL COMMENT '受试者UUID',
    doctor_id BIGINT COMMENT '操作医生ID',
    hospital_id BIGINT NOT NULL COMMENT '所属医院ID',
    assess_time DATETIME COMMENT '评估时间',
    assess_type INT DEFAULT 1 COMMENT '评估类型: 1-基线期, 2-随访期',
    follow_up_date DATE COMMENT '预计随访日期',
    remark TEXT COMMENT '备注',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted INT DEFAULT 0 COMMENT '逻辑删除: 0-未删除, 1-已删除',
    FOREIGN KEY (subject_uuid) REFERENCES subject(uuid),
    FOREIGN KEY (doctor_id) REFERENCES sys_user(id),
    FOREIGN KEY (hospital_id) REFERENCES sys_hospital(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. 量表配置表（核心创新 - 配置驱动）
CREATE TABLE IF NOT EXISTS form_schema (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    scale_code VARCHAR(50) UNIQUE NOT NULL COMMENT '量表编码，如 MMSE, HAMD, CDR',
    scale_name VARCHAR(100) NOT NULL COMMENT '量表名称',
    config_json JSON NOT NULL COMMENT '完整量表配置（条目、选项、计分方式、跳转规则）',
    scoring_rules JSON COMMENT '计分规则（总分计算、分级阈值、教育年限分档）',
    scoring_version VARCHAR(20) COMMENT '规则版本，用于历史分数追溯',
    description TEXT COMMENT '量表说明',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted INT DEFAULT 0 COMMENT '逻辑删除: 0-未删除, 1-已删除'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. 答卷表（核心 - client_uuid幂等判重）
CREATE TABLE IF NOT EXISTS response (
    uuid VARCHAR(36) PRIMARY KEY COMMENT 'client_uuid，由客户端生成，幂等判重用',
    assessment_record_uuid VARCHAR(36) NOT NULL COMMENT '关联评估记录UUID',
    form_schema_id BIGINT NOT NULL COMMENT '关联量表配置ID',
    submitted_by BIGINT COMMENT '提交/录入医生ID',
    submit_time DATETIME COMMENT '提交时间',
    responses JSON NOT NULL COMMENT '答卷内容（每条答案含state: ANSWERED/NA/SKIPPED）',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted INT DEFAULT 0 COMMENT '逻辑删除: 0-未删除, 1-已删除',
    FOREIGN KEY (assessment_record_uuid) REFERENCES assessment_record(uuid),
    FOREIGN KEY (form_schema_id) REFERENCES form_schema(id),
    FOREIGN KEY (submitted_by) REFERENCES sys_user(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. 计分结果表（核心 - 与答卷一对一）
CREATE TABLE IF NOT EXISTS score (
    uuid VARCHAR(36) PRIMARY KEY COMMENT 'UUID标识符',
    response_uuid VARCHAR(36) UNIQUE NOT NULL COMMENT '关联答卷UUID',
    total_score DECIMAL(10,1) COMMENT '总分（整数或一位小数）',
    result_level VARCHAR(50) COMMENT '参考分级文本',
    item_scores JSON COMMENT '条目分明细',
    scoring_version VARCHAR(20) COMMENT '所用规则版本',
    calculate_time DATETIME COMMENT '计算时间',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted INT DEFAULT 0 COMMENT '逻辑删除: 0-未删除, 1-已删除',
    FOREIGN KEY (response_uuid) REFERENCES response(uuid)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 插入初始数据
-- 默认超级管理员账号（密码 admin123，生产环境应加密）
INSERT INTO sys_user (username, password, real_name, role, hospital_id) 
VALUES ('admin', 'admin123', '超级管理员', 1, NULL);

-- 插入一期候选量表的初始配置
INSERT INTO form_schema (scale_code, scale_name, config_json, scoring_rules, scoring_version, description) VALUES
('MMSE', 'Mini-Mental State Examination', 
 '{"items":[{"item_id":"ORIENTATION_TIME_1","item_text":"现在是哪一年？","type":"single_choice","options":[{"value":1,"text":"正确"},{"value":0,"text":"错误"}],"scoring":{"max_score":1,"method":"direct"}},{"item_id":"ORIENTATION_TIME_2","item_text":"现在是几月份？","type":"single_choice","options":[{"value":1,"text":"正确"},{"value":0,"text":"错误"}],"scoring":{"max_score":1,"method":"direct"}}],"total_items":2}',
 '{"total_method":"sum","education_adjustment":{"<=6_years":{"cutoff_mild":17,"cutoff_severe":12},">6_years":{"cutoff_mild":24,"cutoff_severe":18}},"levels":[{"min":25,"label":"正常"},{"min":20,"label":"轻度认知障碍"},{"min":0,"label":"重度认知障碍"}]}',
 'v1.0', '简易精神状态检查表'),
('HAMD', 'Hamilton Depression Scale', 
 '{"items":[],"total_items":17}',
 '{"total_method":"sum","levels":[{"min":0,"label":"正常"},{"min":8,"label":"可能有抑郁"},{"min":20,"label":"明显抑郁"},{"min":35,"label":"严重抑郁"}]}',
 'v1.0', '汉密尔顿抑郁量表'),
('HAMA', 'Hamilton Anxiety Scale', 
 '{"items":[],"total_items":14}',
 '{"total_method":"sum","levels":[{"min":0,"label":"正常"},{"min":14,"label":"可能有焦虑"},{"min":21,"label":"明显焦虑"},{"min":29,"label":"严重焦虑"}]}',
 'v1.0', '汉密尔顿焦虑量表'),
('CDR', 'Clinical Dementia Rating', 
 '{"items":[],"total_items":6}',
 '{"total_method":"sum","levels":[{"score":0,"label":"无痴呆"},{"score":0.5,"label":"可疑痴呆"},{"score":1,"label":"轻度痴呆"},{"score":2,"label":"中度痴呆"},{"score":3,"label":"重度痴呆"}]}',
 'v1.0', '临床痴呆评定量表'),
('GDS', 'Geriatric Depression Scale', 
 '{"items":[],"total_items":15}',
 '{"total_method":"sum","levels":[{"min":0,"label":"正常"},{"min":5,"label":"轻度抑郁"},{"min":10,"label":"中度抑郁"},{"min":15,"label":"重度抑郁"}]}',
 'v1.0', '老年抑郁量表'),
('FAQ', 'Functional Assessment Questionnaire', 
 '{"items":[],"total_items":10}',
 '{"total_method":"sum","levels":[{"min":0,"label":"功能正常"},{"min":21,"label":"轻度假性痴呆"},{"min":40,"label":"假性痴呆"}]}',
 'v1.0', '功能活动问卷'),
('NPI', 'Neuropsychiatric Inventory', 
 '{"items":[],"total_items":12}',
 '{"total_method":"sum","levels":[{"min":0,"label":"无精神行为症状"},{"min":12,"label":"轻度精神行为障碍"},{"min":36,"label":"中重度精神行为障碍"}]}',
 'v1.0', '神经精神量表'),
('PSQI', 'Pittsburgh Sleep Quality Index', 
 '{"items":[],"total_items":19}',
 '{"total_method":"sum","levels":[{"min":0,"label":"睡眠质量好"},{"min":5,"label":"睡眠质量差"}]}',
 'v1.0', '匹兹堡睡眠质量指数'),
('ESS', 'Epworth Sleepiness Scale', 
 '{"items":[],"total_items":8}',
 '{"total_method":"sum","levels":[{"min":0,"label":"正常嗜睡程度"},{"min":10,"label":"异常嗜睡程度"}]}',
 'v1.0', '爱泼沃斯嗜睡量表'),
('RBDSQ', 'Rem Behavior Disorder Screening Questionnaire', 
 '{"items":[],"total_items":6}',
 '{"total_method":"sum","levels":[{"min":0,"label":"正常"},{"min":1,"label":"可能RDBS阳性"}]}',
 'v1.0', '快速眼动睡眠期行为障碍筛查问卷');

SELECT 'Database initialization completed successfully!' AS status;
