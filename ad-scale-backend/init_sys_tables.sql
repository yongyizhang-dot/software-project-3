CREATE TABLE IF NOT EXISTS sys_hospital (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    hospital_name VARCHAR(100) COMMENT '医院名称',
    hospital_code VARCHAR(50) COMMENT '医院编码',
    address VARCHAR(255) COMMENT '地址',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted INT DEFAULT 0 COMMENT '逻辑删除: 0-未删除, 1-已删除'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS sys_user (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    hospital_id BIGINT COMMENT '所属医院ID',
    username VARCHAR(50) UNIQUE COMMENT '账号',
    password VARCHAR(255) COMMENT '加密密码',
    real_name VARCHAR(50) COMMENT '真实姓名',
    role INT COMMENT '角色: 1-超级管理员, 2-医院管理员, 3-医生录入员',
    phone VARCHAR(20) COMMENT '联系电话',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted INT DEFAULT 0 COMMENT '逻辑删除: 0-未删除, 1-已删除'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
