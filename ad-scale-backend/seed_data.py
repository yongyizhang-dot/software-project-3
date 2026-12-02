import mysql.connector
import json

conn = mysql.connector.connect(
    host='localhost',
    user='root',
    password='520520',
    database='dementia_scale_system'
)
cursor = conn.cursor()

# Check if admin already exists
cursor.execute("SELECT COUNT(*) FROM sys_user WHERE username='admin'")
if cursor.fetchone()[0] == 0:
    cursor.execute(
        "INSERT INTO sys_user (username, password, real_name, role, hospital_id) VALUES (%s, %s, %s, %s, %s)",
        ('admin', 'admin123', '超级管理员', 1, None)
    )
    print("Inserted admin user")
else:
    print("Admin user already exists")

# Form schemas to insert
schemas = [
    {
        'code': 'MMSE',
        'name': 'Mini-Mental State Examination',
        'config': {"items": [], "total_items": 2},
        'rules': {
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
        },
        'version': 'v1.0',
        'desc': '简易精神状态检查表'
    },
    {
        'code': 'HAMD',
        'name': 'Hamilton Depression Scale - 汉密尔顿抑郁量表',
        'config': {"items": [], "total_items": 17},
        'rules': {
            "total_method": "sum",
            "levels": [
                {"min": 0, "label": "正常"},
                {"min": 8, "label": "可能有抑郁"},
                {"min": 20, "label": "明显抑郁"},
                {"min": 35, "label": "严重抑郁"}
            ]
        },
        'version': 'v1.0',
        'desc': '汉密尔顿抑郁量表（17项）'
    },
    {
        'code': 'HAMA',
        'name': 'Hamilton Anxiety Scale - 汉密尔顿焦虑量表',
        'config': {"items": [], "total_items": 14},
        'rules': {
            "total_method": "sum",
            "levels": [
                {"min": 0, "label": "正常"},
                {"min": 14, "label": "可能有焦虑"},
                {"min": 21, "label": "明显焦虑"},
                {"min": 29, "label": "严重焦虑"}
            ]
        },
        'version': 'v1.0',
        'desc': '汉密尔顿焦虑量表（14项）'
    },
    {
        'code': 'CDR',
        'name': 'Clinical Dementia Rating - 临床痴呆评定量表',
        'config': {"items": [], "total_items": 6},
        'rules': {
            "total_method": "sum",
            "levels": [
                {"score": 0, "label": "无痴呆"},
                {"score": 0.5, "label": "可疑痴呆"},
                {"score": 1, "label": "轻度痴呆"},
                {"score": 2, "label": "中度痴呆"},
                {"score": 3, "label": "重度痴呆"}
            ]
        },
        'version': 'v1.0',
        'desc': '临床痴呆评定量表'
    },
    {
        'code': 'GDS',
        'name': 'Geriatric Depression Scale - 老年抑郁量表',
        'config': {"items": [], "total_items": 15},
        'rules': {
            "total_method": "sum",
            "levels": [
                {"min": 0, "label": "正常"},
                {"min": 5, "label": "轻度抑郁"},
                {"min": 10, "label": "中度抑郁"},
                {"min": 15, "label": "重度抑郁"}
            ]
        },
        'version': 'v1.0',
        'desc': '老年抑郁量表（15项）'
    }
]

for s in schemas:
    cursor.execute("SELECT COUNT(*) FROM form_schema WHERE scale_code=%s", (s['code'],))
    if cursor.fetchone()[0] == 0:
        cursor.execute(
            """INSERT INTO form_schema (scale_code, scale_name, config_json, scoring_rules, scoring_version, description) 
               VALUES (%s, %s, %s, %s, %s, %s)""",
            (s['code'], s['name'], json.dumps(s['config'], ensure_ascii=False),
             json.dumps(s['rules'], ensure_ascii=False), s['version'], s['desc'])
        )
        print(f"Inserted form schema: {s['code']}")
    else:
        print(f"Form schema {s['code']} already exists")

conn.commit()
print("\nAll seed data inserted successfully!")

# Verify
cursor.execute("SELECT id, scale_code, scale_name, scoring_version FROM form_schema")
rows = cursor.fetchall()
print(f"\nTotal form schemas: {len(rows)}")
for row in rows:
    print(f"  [{row[0]}] {row[1]} - {row[2]} (v{row[3]})")

cursor.close()
conn.close()
