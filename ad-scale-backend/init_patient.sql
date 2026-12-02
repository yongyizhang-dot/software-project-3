CREATE TABLE IF NOT EXISTS patient (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    hospital_id BIGINT COMMENT '所属医院ID',
    patient_no VARCHAR(50) COMMENT '病历号',
    name VARCHAR(100) COMMENT '姓名',
    gender INT COMMENT '性别: 1-男, 2-女',
    birth_date DATE COMMENT '出生日期',
    education_years INT COMMENT '受教育年限',
    occupation VARCHAR(100) COMMENT '职业',
    marriage INT COMMENT '婚姻状态: 1-未婚, 2-已婚, 3-离异, 4-丧偶',
    phone VARCHAR(20) COMMENT '联系电话',
    address VARCHAR(255) COMMENT '住址',
    family_dementia INT COMMENT '痴呆家族史: 0-无, 1-有',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted INT DEFAULT 0 COMMENT '逻辑删除: 0-未删除, 1-已删除'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
