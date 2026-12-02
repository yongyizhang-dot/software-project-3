USE dementia_scale_system;

INSERT INTO sys_user (username, password, real_name, role, hospital_id) VALUES ('admin', 'admin123', '超级管理员', 1, NULL);

INSERT INTO form_schema (scale_code, scale_name, config_json, scoring_rules, scoring_version, description) VALUES ('MMSE', 'Mini-Mental State Examination', '{"items":[],"total_items":2}', '{"total_method":"sum","education_adjustment":{"<=6_years":{"cutoff_mild":17,"cutoff_severe":12},">6_years":{"cutoff_mild":24,"cutoff_severe":18}},"levels":[{"min":25,"label":"正常"},{"min":20,"label":"轻度认知障碍"},{"min":0,"label":"重度认知障碍"}]}', 'v1.0', '简易精神状态检查表');

INSERT INTO form_schema (scale_code, scale_name, config_json, scoring_rules, scoring_version, description) VALUES ('HAMD', 'Hamilton Depression Scale - 汉密尔顿抑郁量表', '{"items":[],"total_items":17}', '{"total_method":"sum","levels":[{"min":0,"label":"正常"},{"min":8,"label":"可能有抑郁"},{"min":20,"label":"明显抑郁"},{"min":35,"label":"严重抑郁"}]}', 'v1.0', '汉密尔顿抑郁量表（17项）');

INSERT INTO form_schema (scale_code, scale_name, config_json, scoring_rules, scoring_version, description) VALUES ('HAMA', 'Hamilton Anxiety Scale - 汉密尔顿焦虑量表', '{"items":[],"total_items":14}', '{"total_method":"sum","levels":[{"min":0,"label":"正常"},{"min":14,"label":"可能有焦虑"},{"min":21,"label":"明显焦虑"},{"min":29,"label":"严重焦虑"}]}', 'v1.0', '汉密尔顿焦虑量表（14项）');

INSERT INTO form_schema (scale_code, scale_name, config_json, scoring_rules, scoring_version, description) VALUES ('CDR', 'Clinical Dementia Rating - 临床痴呆评定量表', '{"items":[],"total_items":6}', '{"total_method":"sum","levels":[{"score":0,"label":"无痴呆"},{"score":0.5,"label":"可疑痴呆"},{"score":1,"label":"轻度痴呆"},{"score":2,"label":"中度痴呆"},{"score":3,"label":"重度痴呆"}]}', 'v1.0', '临床痴呆评定量表');

INSERT INTO form_schema (scale_code, scale_name, config_json, scoring_rules, scoring_version, description) VALUES ('GDS', 'Geriatric Depression Scale - 老年抑郁量表', '{"items":[],"total_items":15}', '{"total_method":"sum","levels":[{"min":0,"label":"正常"},{"min":5,"label":"轻度抑郁"},{"min":10,"label":"中度抑郁"},{"min":15,"label":"重度抑郁"}]}', 'v1.0', '老年抑郁量表（15项）');

SELECT 'Seed data inserted successfully!' AS status;
