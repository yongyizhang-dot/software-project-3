// 本文件由 tools/build-schemas-js.js 自动生成，请勿手改；修改 schemas/*.json 后重新生成。
export const SCHEMAS = {
  "cdr_rating": {
    "form_id": "cdr_rating",
    "name": "临床痴呆评定量表（CDR）· 医生评分卷",
    "version": 1,
    "respondent_type": "clinician",
    "source": "《5.CDR.pdf》p7-p8：6 个功能域各 0/0.5/1/2/3；整体评分（记忆为主项、其余 5 项为次要项，含就近联合原则）；CDR-SB=6 域之和",
    "items": [
      {
        "item_id": "mem",
        "text": "记忆（CDR=0 无缺损 … CDR=3 严重记忆丧失）",
        "type": "single",
        "options": [
          {
            "label": "0 健康",
            "score": 0
          },
          {
            "label": "0.5 可疑",
            "score": 0.5
          },
          {
            "label": "1 轻度",
            "score": 1
          },
          {
            "label": "2 中度",
            "score": 2
          },
          {
            "label": "3 重度",
            "score": 3
          }
        ],
        "required": true
      },
      {
        "item_id": "ori",
        "text": "定向力",
        "type": "single",
        "options": [
          {
            "label": "0 健康",
            "score": 0
          },
          {
            "label": "0.5 可疑",
            "score": 0.5
          },
          {
            "label": "1 轻度",
            "score": 1
          },
          {
            "label": "2 中度",
            "score": 2
          },
          {
            "label": "3 重度",
            "score": 3
          }
        ],
        "required": true
      },
      {
        "item_id": "jud",
        "text": "判断与解决问题的能力",
        "type": "single",
        "options": [
          {
            "label": "0 健康",
            "score": 0
          },
          {
            "label": "0.5 可疑",
            "score": 0.5
          },
          {
            "label": "1 轻度",
            "score": 1
          },
          {
            "label": "2 中度",
            "score": 2
          },
          {
            "label": "3 重度",
            "score": 3
          }
        ],
        "required": true
      },
      {
        "item_id": "soc",
        "text": "社会事务",
        "type": "single",
        "options": [
          {
            "label": "0 健康",
            "score": 0
          },
          {
            "label": "0.5 可疑",
            "score": 0.5
          },
          {
            "label": "1 轻度",
            "score": 1
          },
          {
            "label": "2 中度",
            "score": 2
          },
          {
            "label": "3 重度",
            "score": 3
          }
        ],
        "required": true
      },
      {
        "item_id": "hom",
        "text": "家务与业余爱好",
        "type": "single",
        "options": [
          {
            "label": "0 健康",
            "score": 0
          },
          {
            "label": "0.5 可疑",
            "score": 0.5
          },
          {
            "label": "1 轻度",
            "score": 1
          },
          {
            "label": "2 中度",
            "score": 2
          },
          {
            "label": "3 重度",
            "score": 3
          }
        ],
        "required": true
      },
      {
        "item_id": "self",
        "text": "个人自理能力",
        "type": "single",
        "options": [
          {
            "label": "0 健康",
            "score": 0
          },
          {
            "label": "0.5 可疑",
            "score": 0.5
          },
          {
            "label": "1 轻度",
            "score": 1
          },
          {
            "label": "2 中度",
            "score": 2
          },
          {
            "label": "3 重度",
            "score": 3
          }
        ],
        "required": true
      }
    ],
    "scoring": {
      "mode": "cdr_global",
      "version": 1,
      "rules": [
        {
          "rule_id": "global",
          "type": "formula",
          "fn": "cdr.global",
          "inputs": [
            "mem",
            "ori",
            "jud",
            "soc",
            "hom",
            "self"
          ]
        },
        {
          "rule_id": "sb",
          "type": "sum",
          "inputs": [
            "mem",
            "ori",
            "jud",
            "soc",
            "hom",
            "self"
          ]
        }
      ],
      "metrics": [
        {
          "key": "global",
          "label": "整体 CDR（global CDR）",
          "rule_id": "global",
          "primary": true
        },
        {
          "key": "sb",
          "label": "CDR-SB（各域总和）",
          "rule_id": "sb",
          "unit": "分"
        }
      ],
      "cutoff": {
        "metric": "global",
        "by": "total",
        "bands": [
          {
            "min": 0,
            "max": 0,
            "ref": "健康（CDR=0）"
          },
          {
            "min": 0.5,
            "max": 0.5,
            "ref": "可疑痴呆（CDR=0.5）"
          },
          {
            "min": 1,
            "max": 1,
            "ref": "轻度痴呆（CDR=1）"
          },
          {
            "min": 2,
            "max": 2,
            "ref": "中度痴呆（CDR=2）"
          },
          {
            "min": 3,
            "max": 3,
            "ref": "重度痴呆（CDR=3）"
          }
        ]
      }
    }
  },
  "cdr_informant": {
    "form_id": "cdr_informant",
    "name": "临床痴呆评定量表（CDR）· 知情者访谈卷",
    "version": 2,
    "respondent_type": "informant",
    "source": "《5.CDR.pdf》p1-p4「1）询问知情者」完整条目；访谈条目不计分，计分见 cdr_rating（6 域分值 + 整体评分规则）",
    "note": "所有条目 scored=false；goto 表示访谈跳转，被跳过的题前端记为 skipped，不得记为不适用(NA)。",
    "items": [
      {
        "item_id": "b1_1",
        "section": "记忆",
        "text": "他/她有记忆或思维的问题吗？",
        "type": "single",
        "scored": false,
        "options": [
          {
            "label": "否",
            "score": 0
          },
          {
            "label": "是",
            "score": 1
          }
        ]
      },
      {
        "item_id": "b1_1a",
        "section": "记忆",
        "text": "假如是，这个问题是经常的吗（而不是偶尔出现）？",
        "type": "single",
        "scored": false,
        "options": [
          {
            "label": "否",
            "score": 0
          },
          {
            "label": "是",
            "score": 1
          }
        ]
      },
      {
        "item_id": "b1_2",
        "section": "记忆",
        "text": "他/她能回忆起最近发生的事情吗？",
        "type": "single",
        "scored": false,
        "options": [
          {
            "label": "通常",
            "score": 0
          },
          {
            "label": "有时",
            "score": 1
          },
          {
            "label": "很少",
            "score": 2
          }
        ]
      },
      {
        "item_id": "b1_3",
        "section": "记忆",
        "text": "他/她能记住短的购物清单吗？",
        "type": "single",
        "scored": false,
        "options": [
          {
            "label": "通常",
            "score": 0
          },
          {
            "label": "有时",
            "score": 1
          },
          {
            "label": "很少",
            "score": 2
          }
        ]
      },
      {
        "item_id": "b1_4",
        "section": "记忆",
        "text": "在过去的一年中他/她记忆力有减退吗？",
        "type": "single",
        "scored": false,
        "options": [
          {
            "label": "否",
            "score": 0
          },
          {
            "label": "是",
            "score": 1
          }
        ]
      },
      {
        "item_id": "b1_5",
        "section": "记忆",
        "text": "他/她的记忆状况是否几年前就严重到妨碍他/她的日常活动能力（或退休前的活动）？（别人的看法）",
        "type": "single",
        "scored": false,
        "options": [
          {
            "label": "否",
            "score": 0
          },
          {
            "label": "是",
            "score": 1
          }
        ]
      },
      {
        "item_id": "b1_6",
        "section": "记忆",
        "text": "他/她会完全忘记几周内的大事吗（如：来访、出行、聚会、婚礼等）？",
        "type": "single",
        "scored": false,
        "options": [
          {
            "label": "很少",
            "score": 0
          },
          {
            "label": "有时",
            "score": 1
          },
          {
            "label": "通常",
            "score": 2
          }
        ]
      },
      {
        "item_id": "b1_7",
        "section": "记忆",
        "text": "他/她经常忘记重要事情的确切细节吗？",
        "type": "single",
        "scored": false,
        "options": [
          {
            "label": "很少",
            "score": 0
          },
          {
            "label": "有时",
            "score": 1
          },
          {
            "label": "通常",
            "score": 2
          }
        ]
      },
      {
        "item_id": "b1_8",
        "section": "记忆",
        "text": "他/她经常完全忘记很早以前的重要事情吗（如：生日、结婚日期、就业单位）？",
        "type": "single",
        "scored": false,
        "options": [
          {
            "label": "很少",
            "score": 0
          },
          {
            "label": "有时",
            "score": 1
          },
          {
            "label": "通常",
            "score": 2
          }
        ]
      },
      {
        "item_id": "b1_9",
        "section": "记忆",
        "text": "记录一周以内的事件（地点、开始/持续/结束时间、参加者、如何到达现场）",
        "type": "text_note",
        "scored": false
      },
      {
        "item_id": "b1_10",
        "section": "记忆",
        "text": "记录一月以内的事件",
        "type": "text_note",
        "scored": false
      },
      {
        "item_id": "b1_11",
        "section": "记忆",
        "text": "他/她是什么时候出生的？（年/月/日）",
        "type": "text_note",
        "scored": false
      },
      {
        "item_id": "b1_12",
        "section": "记忆",
        "text": "他/她在什么地方出生的？（省/市（县））",
        "type": "text_note",
        "scored": false
      },
      {
        "item_id": "b1_13",
        "section": "记忆",
        "text": "他/她最后就读的学校（名称/地点/年级）",
        "type": "text_note",
        "scored": false
      },
      {
        "item_id": "b1_14",
        "section": "记忆",
        "text": "他/她主要的工作是什么？假如没有，配偶的主要工作是什么？",
        "type": "text_note",
        "scored": false
      },
      {
        "item_id": "b1_15",
        "section": "记忆",
        "text": "他/她最后的主要工作是什么？",
        "type": "text_note",
        "scored": false
      },
      {
        "item_id": "b1_16",
        "section": "记忆",
        "text": "他/她（或配偶）何时退休的？为什么？",
        "type": "text_note",
        "scored": false
      },
      {
        "item_id": "b2_1",
        "section": "定向",
        "text": "他/她是否经常准确知道当月的日期？",
        "type": "single",
        "scored": false,
        "options": [
          {
            "label": "通常",
            "score": 0
          },
          {
            "label": "有时",
            "score": 1
          },
          {
            "label": "很少",
            "score": 2
          },
          {
            "label": "不详",
            "score": 9
          }
        ]
      },
      {
        "item_id": "b2_2",
        "section": "定向",
        "text": "月份？",
        "type": "single",
        "scored": false,
        "options": [
          {
            "label": "通常",
            "score": 0
          },
          {
            "label": "有时",
            "score": 1
          },
          {
            "label": "很少",
            "score": 2
          },
          {
            "label": "不详",
            "score": 9
          }
        ]
      },
      {
        "item_id": "b2_3",
        "section": "定向",
        "text": "年份？",
        "type": "single",
        "scored": false,
        "options": [
          {
            "label": "通常",
            "score": 0
          },
          {
            "label": "有时",
            "score": 1
          },
          {
            "label": "很少",
            "score": 2
          },
          {
            "label": "不详",
            "score": 9
          }
        ]
      },
      {
        "item_id": "b2_4",
        "section": "定向",
        "text": "星期几？",
        "type": "single",
        "scored": false,
        "options": [
          {
            "label": "通常",
            "score": 0
          },
          {
            "label": "有时",
            "score": 1
          },
          {
            "label": "很少",
            "score": 2
          },
          {
            "label": "不详",
            "score": 9
          }
        ]
      },
      {
        "item_id": "b2_5",
        "section": "定向",
        "text": "他/她判断时间关系有困难吗（如发生在过去互相关联的事情）？",
        "type": "single",
        "scored": false,
        "options": [
          {
            "label": "很少",
            "score": 0
          },
          {
            "label": "有时",
            "score": 1
          },
          {
            "label": "通常",
            "score": 2
          },
          {
            "label": "不详",
            "score": 9
          }
        ]
      },
      {
        "item_id": "b2_6",
        "section": "定向",
        "text": "在熟悉的街区，他/她是否能找到自己想去的地方？",
        "type": "single",
        "scored": false,
        "options": [
          {
            "label": "通常",
            "score": 0
          },
          {
            "label": "有时",
            "score": 1
          },
          {
            "label": "很少",
            "score": 2
          },
          {
            "label": "不详",
            "score": 9
          }
        ]
      },
      {
        "item_id": "b2_7",
        "section": "定向",
        "text": "在居住区以外的地方，他/她是否能从一个地方到另一个地方？",
        "type": "single",
        "scored": false,
        "options": [
          {
            "label": "通常",
            "score": 0
          },
          {
            "label": "有时",
            "score": 1
          },
          {
            "label": "很少",
            "score": 2
          },
          {
            "label": "不详",
            "score": 9
          }
        ]
      },
      {
        "item_id": "b2_8",
        "section": "定向",
        "text": "在室内，他/她是否能找到自己想去的地方？",
        "type": "single",
        "scored": false,
        "options": [
          {
            "label": "通常",
            "score": 0
          },
          {
            "label": "有时",
            "score": 1
          },
          {
            "label": "很少",
            "score": 2
          },
          {
            "label": "不详",
            "score": 9
          }
        ]
      },
      {
        "item_id": "b3_1",
        "section": "判断",
        "text": "总的来说，评定他/她解决问题的能力",
        "type": "single",
        "scored": false,
        "options": [
          {
            "label": "和以前一样好",
            "score": 0
          },
          {
            "label": "不如以前好",
            "score": 1
          },
          {
            "label": "一般",
            "score": 2
          },
          {
            "label": "差",
            "score": 3
          },
          {
            "label": "根本没有能力",
            "score": 4
          }
        ]
      },
      {
        "item_id": "b3_2",
        "section": "判断",
        "text": "评定他/她处理少量钱财的能力（换零钱、找零钱）",
        "type": "single",
        "scored": false,
        "options": [
          {
            "label": "没有丧失",
            "score": 0
          },
          {
            "label": "有些丧失",
            "score": 1
          },
          {
            "label": "严重丧失",
            "score": 2
          }
        ]
      },
      {
        "item_id": "b3_3",
        "section": "判断",
        "text": "评定他/她处理复杂财务或生意交易的能力（收支平衡、付费）",
        "type": "single",
        "scored": false,
        "options": [
          {
            "label": "没有丧失",
            "score": 0
          },
          {
            "label": "有些丧失",
            "score": 1
          },
          {
            "label": "严重丧失",
            "score": 2
          }
        ]
      },
      {
        "item_id": "b3_4",
        "section": "判断",
        "text": "他/她是否能处理家庭中发生的紧急情况（水管渗漏、着火）",
        "type": "single",
        "scored": false,
        "options": [
          {
            "label": "和以前一样好",
            "score": 0
          },
          {
            "label": "因为思维障碍不如以前好",
            "score": 1
          },
          {
            "label": "严重丧失",
            "score": 2
          },
          {
            "label": "由于其它原因不如以前好（具体）",
            "score": 9
          }
        ]
      },
      {
        "item_id": "b3_5",
        "section": "判断",
        "text": "他/她能理解所处境况或别人对某一问题的解释吗？",
        "type": "single",
        "scored": false,
        "options": [
          {
            "label": "通常",
            "score": 0
          },
          {
            "label": "有时",
            "score": 1
          },
          {
            "label": "很少",
            "score": 2
          },
          {
            "label": "不详",
            "score": 9
          }
        ]
      },
      {
        "item_id": "b3_6",
        "section": "判断",
        "text": "在社交场合或与他人交往时，他/她的行为适当吗（按平常风格，评定行为不是外表）？",
        "type": "single",
        "scored": false,
        "options": [
          {
            "label": "通常",
            "score": 0
          },
          {
            "label": "有时",
            "score": 1
          },
          {
            "label": "很少",
            "score": 2
          },
          {
            "label": "不详",
            "score": 9
          }
        ]
      },
      {
        "item_id": "b4_1",
        "section": "社会活动",
        "text": "他/她仍在工作吗？",
        "type": "single",
        "scored": false,
        "options": [
          {
            "label": "是",
            "score": 0
          },
          {
            "label": "否",
            "score": 1
          },
          {
            "label": "不适用",
            "score": 9
          }
        ],
        "goto": [
          {
            "when": "是",
            "to": "b4_3"
          },
          {
            "when": "不适用",
            "to": "b4_4"
          }
        ]
      },
      {
        "item_id": "b4_2",
        "section": "社会活动",
        "text": "记忆或思维障碍是他/她决定退休的原因吗？",
        "type": "single",
        "scored": false,
        "options": [
          {
            "label": "否",
            "score": 0
          },
          {
            "label": "是",
            "score": 1
          },
          {
            "label": "不详",
            "score": 9
          }
        ]
      },
      {
        "item_id": "b4_3",
        "section": "社会活动",
        "text": "因为记忆或思维障碍，他/她在工作中有明显的困难吗？",
        "type": "single",
        "scored": false,
        "options": [
          {
            "label": "无或很少",
            "score": 0
          },
          {
            "label": "有时",
            "score": 1
          },
          {
            "label": "通常",
            "score": 2
          },
          {
            "label": "不详",
            "score": 9
          }
        ]
      },
      {
        "item_id": "b4_4",
        "section": "社会活动",
        "text": "他/她过去骑自行车吗？",
        "type": "single",
        "scored": false,
        "options": [
          {
            "label": "否",
            "score": 0
          },
          {
            "label": "是",
            "score": 1
          }
        ],
        "goto": [
          {
            "when": "否",
            "to": "b4_8"
          }
        ]
      },
      {
        "item_id": "b4_5",
        "section": "社会活动",
        "text": "他/她现在骑自行车吗？",
        "type": "single",
        "scored": false,
        "options": [
          {
            "label": "否",
            "score": 0
          },
          {
            "label": "是",
            "score": 1
          }
        ]
      },
      {
        "item_id": "b4_6",
        "section": "社会活动",
        "text": "如果否，是否是因为记忆力或思维问题？",
        "type": "single",
        "scored": false,
        "options": [
          {
            "label": "否",
            "score": 0
          },
          {
            "label": "是",
            "score": 1
          }
        ]
      },
      {
        "item_id": "b4_7",
        "section": "社会活动",
        "text": "假如他/她仍坚持骑自行车，是否会因为思维能力不佳而出现问题或危险？",
        "type": "single",
        "scored": false,
        "options": [
          {
            "label": "否",
            "score": 0
          },
          {
            "label": "是",
            "score": 1
          }
        ]
      },
      {
        "item_id": "b4_8",
        "section": "社会活动",
        "text": "他/她能独立购买需要的东西吗？",
        "type": "single",
        "scored": false,
        "options": [
          {
            "label": "总是",
            "score": 0
          },
          {
            "label": "有时（购买有限数量、重复购买或忘记所需物品）",
            "score": 1
          },
          {
            "label": "很少或从来不（每次购物均需别人陪同）",
            "score": 2
          },
          {
            "label": "不详",
            "score": 9
          }
        ]
      },
      {
        "item_id": "b4_9",
        "section": "社会活动",
        "text": "他/她在家庭以外能独立地进行活动吗？",
        "type": "single",
        "scored": false,
        "options": [
          {
            "label": "总是（有意义的参加活动，如发表意见、选举）",
            "score": 0
          },
          {
            "label": "有时（有限地或进行常规活动，如能开会、能去理发）",
            "score": 1
          },
          {
            "label": "很少或从来不（没有帮助一般不能进行活动）",
            "score": 2
          },
          {
            "label": "不详",
            "score": 9
          }
        ]
      },
      {
        "item_id": "b4_10",
        "section": "社会活动",
        "text": "他/她是否经常被带去参加家庭以外的社会活动？",
        "type": "single",
        "scored": false,
        "options": [
          {
            "label": "否",
            "score": 0
          },
          {
            "label": "是",
            "score": 1
          }
        ]
      },
      {
        "item_id": "b4_11",
        "section": "社会活动",
        "text": "不经意的观察会觉得他/她的行为异常吗？",
        "type": "single",
        "scored": false,
        "options": [
          {
            "label": "否",
            "score": 0
          },
          {
            "label": "是",
            "score": 1
          }
        ]
      },
      {
        "item_id": "b4_12",
        "section": "社会活动",
        "text": "他/她能很好地参加社交活动吗？",
        "type": "single",
        "scored": false,
        "options": [
          {
            "label": "否",
            "score": 0
          },
          {
            "label": "是",
            "score": 1
          }
        ]
      },
      {
        "item_id": "b5_1a",
        "section": "家务与爱好",
        "text": "他/她做家务的能力出现了什么变化？",
        "type": "text_note",
        "scored": false
      },
      {
        "item_id": "b5_1b",
        "section": "家务与爱好",
        "text": "他/她还能把哪些事情做好？",
        "type": "text_note",
        "scored": false
      },
      {
        "item_id": "b5_2a",
        "section": "家务与爱好",
        "text": "他/她从事业余爱好的能力有什么改变？",
        "type": "text_note",
        "scored": false
      },
      {
        "item_id": "b5_2b",
        "section": "家务与爱好",
        "text": "他/她还能把哪些爱好的事情做好？",
        "type": "text_note",
        "scored": false
      },
      {
        "item_id": "b5_3",
        "section": "家务与爱好",
        "text": "有哪些家务和爱好他/她再也无法做好了？",
        "type": "text_note",
        "scored": false
      },
      {
        "item_id": "b5_4",
        "section": "家务与爱好",
        "text": "患者做家务的能力",
        "type": "single",
        "scored": false,
        "options": [
          {
            "label": "没有丧失",
            "score": 0
          },
          {
            "label": "部分丧失",
            "score": 0.5
          },
          {
            "label": "严重丧失",
            "score": 1
          }
        ]
      },
      {
        "item_id": "b5_5",
        "section": "家务与爱好",
        "text": "他/她做家务的能力（检查者综合判断）",
        "type": "single",
        "scored": false,
        "options": [
          {
            "label": "在日常活动中功能正常",
            "score": 0
          },
          {
            "label": "能进行日常活动，但达不到既往水平",
            "score": 1
          },
          {
            "label": "能独立完成某些活动（吸尘器、做简单的饭）",
            "score": 2
          },
          {
            "label": "仅能从事有限的活动（指导下洗盘子、摆碗筷）",
            "score": 3
          },
          {
            "label": "缺乏有意义的功能（严密指导下可铺床）",
            "score": 4
          }
        ]
      },
      {
        "item_id": "b6_1",
        "section": "个人自理",
        "text": "穿衣",
        "type": "single",
        "scored": false,
        "options": [
          {
            "label": "0 独立完成",
            "score": 0
          },
          {
            "label": "1 有时系错扣子等",
            "score": 1
          },
          {
            "label": "2 顺序错误，常忘记某一件",
            "score": 2
          },
          {
            "label": "3 不能穿衣",
            "score": 3
          }
        ]
      },
      {
        "item_id": "b6_2",
        "section": "个人自理",
        "text": "清洁与修饰",
        "type": "single",
        "scored": false,
        "options": [
          {
            "label": "0 无需帮助",
            "score": 0
          },
          {
            "label": "1 需要敦促",
            "score": 1
          },
          {
            "label": "2 有时需要帮助",
            "score": 2
          },
          {
            "label": "3 总是或几乎总是需要帮助",
            "score": 3
          }
        ]
      },
      {
        "item_id": "b6_3",
        "section": "个人自理",
        "text": "吃饭",
        "type": "single",
        "scored": false,
        "options": [
          {
            "label": "0 干净，餐具适当",
            "score": 0
          },
          {
            "label": "1 零乱，只用汤勺",
            "score": 1
          },
          {
            "label": "2 只能吃简单的固体食物",
            "score": 2
          },
          {
            "label": "3 完全依赖他人喂食",
            "score": 3
          }
        ]
      },
      {
        "item_id": "b6_4",
        "section": "个人自理",
        "text": "括约肌控制",
        "type": "single",
        "scored": false,
        "options": [
          {
            "label": "0 控制正常",
            "score": 0
          },
          {
            "label": "1 有时尿床",
            "score": 1
          },
          {
            "label": "2 经常尿床",
            "score": 2
          },
          {
            "label": "3 大小便失禁",
            "score": 3
          }
        ]
      },
      {
        "item_id": "b6_note",
        "section": "个人自理",
        "text": "其它需要澄清的注释",
        "type": "text_note",
        "scored": false
      }
    ],
    "scoring": {
      "mode": "none",
      "version": 1,
      "rules": [],
      "metrics": []
    }
  },
  "cdr_patient": {
    "form_id": "cdr_patient",
    "name": "临床痴呆评定量表（CDR）· 受试者访谈卷",
    "version": 2,
    "respondent_type": "self",
    "source": "《5.CDR.pdf》p4-p6「2）询问受试者」完整条目；访谈条目不计分，计分见 cdr_rating",
    "note": "所有条目 scored=false；访谈记录由医生据此完成 cdr_rating 的 6 个功能域评分。",
    "items": [
      {
        "item_id": "a1_1",
        "section": "记忆",
        "text": "你在记忆或思维方面有问题吗？",
        "type": "single",
        "scored": false,
        "options": [
          {
            "label": "否",
            "score": 0
          },
          {
            "label": "是",
            "score": 1
          }
        ]
      },
      {
        "item_id": "a1_2",
        "section": "记忆",
        "text": "复述一周以内的事件（记录内容，并按 0 大部分正确 / 0.5 部分正确 / 1 大部分不正确 人工判定）",
        "type": "text_note",
        "scored": false
      },
      {
        "item_id": "a1_3",
        "section": "记忆",
        "text": "复述一月以内的事件",
        "type": "text_note",
        "scored": false
      },
      {
        "item_id": "a1_4",
        "section": "记忆",
        "text": "记住姓名与地址：张丹 / 北京市 / 王府井街 / 42 号（重复至能正确重复，最多三遍）",
        "type": "text_note",
        "scored": false
      },
      {
        "item_id": "a1_5",
        "section": "记忆",
        "text": "你是什么时候出生的？（年/月/日）",
        "type": "text_note",
        "scored": false
      },
      {
        "item_id": "a1_6",
        "section": "记忆",
        "text": "你在什么地方出生的？（省/市（县））",
        "type": "text_note",
        "scored": false
      },
      {
        "item_id": "a1_7",
        "section": "记忆",
        "text": "你最后就读的学校（名称/地点/年级）",
        "type": "text_note",
        "scored": false
      },
      {
        "item_id": "a1_8",
        "section": "记忆",
        "text": "你主要的工作是什么？假如没有，配偶的主要工作是什么？",
        "type": "text_note",
        "scored": false
      },
      {
        "item_id": "a1_9",
        "section": "记忆",
        "text": "你最后的主要工作是什么？",
        "type": "text_note",
        "scored": false
      },
      {
        "item_id": "a1_10",
        "section": "记忆",
        "text": "你（或配偶）何时退休的？为什么？",
        "type": "text_note",
        "scored": false
      },
      {
        "item_id": "a1_11",
        "section": "记忆",
        "text": "请重复刚才让您记住的名称和地址（记录正确的成份）",
        "type": "text_note",
        "scored": false
      },
      {
        "item_id": "a2_1",
        "section": "定向",
        "text": "今天是几号？",
        "type": "single",
        "scored": false,
        "options": [
          {
            "label": "正确",
            "score": 0
          },
          {
            "label": "不正确",
            "score": 1
          }
        ]
      },
      {
        "item_id": "a2_2",
        "section": "定向",
        "text": "今天是星期几？",
        "type": "single",
        "scored": false,
        "options": [
          {
            "label": "正确",
            "score": 0
          },
          {
            "label": "不正确",
            "score": 1
          }
        ]
      },
      {
        "item_id": "a2_3",
        "section": "定向",
        "text": "现在是几月份？",
        "type": "single",
        "scored": false,
        "options": [
          {
            "label": "正确",
            "score": 0
          },
          {
            "label": "不正确",
            "score": 1
          }
        ]
      },
      {
        "item_id": "a2_4",
        "section": "定向",
        "text": "今年是哪一年？",
        "type": "single",
        "scored": false,
        "options": [
          {
            "label": "正确",
            "score": 0
          },
          {
            "label": "不正确",
            "score": 1
          }
        ]
      },
      {
        "item_id": "a2_5",
        "section": "定向",
        "text": "这个地方的名称是什么？",
        "type": "single",
        "scored": false,
        "options": [
          {
            "label": "正确",
            "score": 0
          },
          {
            "label": "不正确",
            "score": 1
          }
        ]
      },
      {
        "item_id": "a2_6",
        "section": "定向",
        "text": "我们住在哪个城市或城镇？",
        "type": "single",
        "scored": false,
        "options": [
          {
            "label": "正确",
            "score": 0
          },
          {
            "label": "不正确",
            "score": 1
          }
        ]
      },
      {
        "item_id": "a2_7",
        "section": "定向",
        "text": "现在几点了？",
        "type": "single",
        "scored": false,
        "options": [
          {
            "label": "正确",
            "score": 0
          },
          {
            "label": "不正确",
            "score": 1
          }
        ]
      },
      {
        "item_id": "a2_8",
        "section": "定向",
        "text": "受试者知道陪他/她来的人是谁吗？",
        "type": "single",
        "scored": false,
        "options": [
          {
            "label": "否",
            "score": 0
          },
          {
            "label": "是",
            "score": 1
          }
        ]
      },
      {
        "item_id": "a3_1",
        "section": "判断",
        "text": "相似性：萝卜和菜花有什么相似之处？",
        "type": "single",
        "scored": false,
        "options": [
          {
            "label": "0 蔬菜",
            "score": 0
          },
          {
            "label": "1 吃的东西/生长的东西/能做饭的东西",
            "score": 1
          },
          {
            "label": "2 回答不切题/不一样/买来的",
            "score": 2
          }
        ]
      },
      {
        "item_id": "a3_2",
        "section": "判断",
        "text": "相似性：书桌和书架有什么相似之处？",
        "type": "single",
        "scored": false,
        "options": [
          {
            "label": "0 家具/办公家具/都是放书用的",
            "score": 0
          },
          {
            "label": "1 木头的/有腿",
            "score": 1
          },
          {
            "label": "2 回答不切题/不一样",
            "score": 2
          }
        ]
      },
      {
        "item_id": "a3_3",
        "section": "判断",
        "text": "区别：谎言和错误有什么不同？",
        "type": "single",
        "scored": false,
        "options": [
          {
            "label": "0 一个故意，一个无意",
            "score": 0
          },
          {
            "label": "1 一个不好，一个好；或只解释一个",
            "score": 1
          },
          {
            "label": "2 其他答案，差不多",
            "score": 2
          }
        ]
      },
      {
        "item_id": "a3_4",
        "section": "判断",
        "text": "区别：河流和运河有什么不同？",
        "type": "single",
        "scored": false,
        "options": [
          {
            "label": "0 一个天然，一个人工",
            "score": 0
          },
          {
            "label": "2 其它答案",
            "score": 2
          }
        ]
      },
      {
        "item_id": "a3_5",
        "section": "判断",
        "text": "计算：1 元等于多少个 5 分？",
        "type": "single",
        "scored": false,
        "options": [
          {
            "label": "正确",
            "score": 0
          },
          {
            "label": "不正确",
            "score": 1
          }
        ]
      },
      {
        "item_id": "a3_6",
        "section": "判断",
        "text": "计算：六元七角五分等于多少个二角五分？",
        "type": "single",
        "scored": false,
        "options": [
          {
            "label": "正确",
            "score": 0
          },
          {
            "label": "不正确",
            "score": 1
          }
        ]
      },
      {
        "item_id": "a3_7",
        "section": "判断",
        "text": "计算：从 20 减去 3，再从每一个得数连续减 3",
        "type": "single",
        "scored": false,
        "options": [
          {
            "label": "正确",
            "score": 0
          },
          {
            "label": "不正确",
            "score": 1
          }
        ]
      },
      {
        "item_id": "a3_8",
        "section": "判断",
        "text": "判断：当你到达一个陌生的城市，你如何找到你想到达的一个单位？",
        "type": "single",
        "scored": false,
        "options": [
          {
            "label": "0 问路人/警察、查地图、打 114",
            "score": 0
          },
          {
            "label": "1 其他不佳的答案",
            "score": 1
          },
          {
            "label": "2 没有明确的反应",
            "score": 2
          }
        ]
      },
      {
        "item_id": "a3_9",
        "section": "判断",
        "text": "受试者对自身生活能力减退和处境以及为什么来做检查的理解程度",
        "type": "single",
        "scored": false,
        "options": [
          {
            "label": "1 自知力好",
            "score": 1
          },
          {
            "label": "2 有部份自知力",
            "score": 2
          },
          {
            "label": "3 无自知力",
            "score": 3
          }
        ]
      },
      {
        "item_id": "a3_note",
        "section": "判断",
        "text": "其它需要澄清的注释",
        "type": "text_note",
        "scored": false
      }
    ],
    "scoring": {
      "mode": "none",
      "version": 1,
      "rules": [],
      "metrics": []
    }
  },
  "faq": {
    "form_id": "faq",
    "name": "功能活动问卷（FAQ）",
    "version": 1,
    "respondent_type": "informant",
    "source": "《4.最新量表操作说明修订版》p6-7。界值：MCI≥9；SCD 参考范围 6-8。NA=该项目不适合或老人从来不做",
    "items": [
      {
        "item_id": "q1",
        "text": "使用电话或手机",
        "type": "single",
        "options": [
          {
            "label": "0 没有任何困难，能独立完成，不需他人帮助",
            "score": 0
          },
          {
            "label": "1 有些困难，需要他人指导或监督",
            "score": 1
          },
          {
            "label": "2 需要帮助才能完成，部分依赖",
            "score": 2
          },
          {
            "label": "3 本人无法完成，或完全由他人代替完成",
            "score": 3
          }
        ],
        "allow_na": true,
        "required": true
      },
      {
        "item_id": "q2",
        "text": "整理家庭物品井井有条、不凌乱",
        "type": "single",
        "options": [
          {
            "label": "0 没有任何困难，能独立完成，不需他人帮助",
            "score": 0
          },
          {
            "label": "1 有些困难，需要他人指导或监督",
            "score": 1
          },
          {
            "label": "2 需要帮助才能完成，部分依赖",
            "score": 2
          },
          {
            "label": "3 本人无法完成，或完全由他人代替完成",
            "score": 3
          }
        ],
        "allow_na": true,
        "required": true
      },
      {
        "item_id": "q3",
        "text": "自行购物（如购买衣服、食品及家庭用品）",
        "type": "single",
        "options": [
          {
            "label": "0 没有任何困难，能独立完成，不需他人帮助",
            "score": 0
          },
          {
            "label": "1 有些困难，需要他人指导或监督",
            "score": 1
          },
          {
            "label": "2 需要帮助才能完成，部分依赖",
            "score": 2
          },
          {
            "label": "3 本人无法完成，或完全由他人代替完成",
            "score": 3
          }
        ],
        "allow_na": true,
        "required": true
      },
      {
        "item_id": "q4",
        "text": "参加需技巧性的游戏或活动（打扑克、下棋、打麻将、绘画、摄影、集邮、书法、木工）",
        "type": "single",
        "options": [
          {
            "label": "0 没有任何困难，能独立完成，不需他人帮助",
            "score": 0
          },
          {
            "label": "1 有些困难，需要他人指导或监督",
            "score": 1
          },
          {
            "label": "2 需要帮助才能完成，部分依赖",
            "score": 2
          },
          {
            "label": "3 本人无法完成，或完全由他人代替完成",
            "score": 3
          }
        ],
        "allow_na": true,
        "required": true
      },
      {
        "item_id": "q5",
        "text": "使用各种电器（电视、空调、微波炉、电饭煲）",
        "type": "single",
        "options": [
          {
            "label": "0 没有任何困难，能独立完成，不需他人帮助",
            "score": 0
          },
          {
            "label": "1 有些困难，需要他人指导或监督",
            "score": 1
          },
          {
            "label": "2 需要帮助才能完成，部分依赖",
            "score": 2
          },
          {
            "label": "3 本人无法完成，或完全由他人代替完成",
            "score": 3
          }
        ],
        "allow_na": true,
        "required": true
      },
      {
        "item_id": "q6",
        "text": "准备和烧一顿饭菜",
        "type": "single",
        "options": [
          {
            "label": "0 没有任何困难，能独立完成，不需他人帮助",
            "score": 0
          },
          {
            "label": "1 有些困难，需要他人指导或监督",
            "score": 1
          },
          {
            "label": "2 需要帮助才能完成，部分依赖",
            "score": 2
          },
          {
            "label": "3 本人无法完成，或完全由他人代替完成",
            "score": 3
          }
        ],
        "allow_na": true,
        "required": true
      },
      {
        "item_id": "q7",
        "text": "关心和了解新鲜事物",
        "type": "single",
        "options": [
          {
            "label": "0 没有任何困难，能独立完成，不需他人帮助",
            "score": 0
          },
          {
            "label": "1 有些困难，需要他人指导或监督",
            "score": 1
          },
          {
            "label": "2 需要帮助才能完成，部分依赖",
            "score": 2
          },
          {
            "label": "3 本人无法完成，或完全由他人代替完成",
            "score": 3
          }
        ],
        "allow_na": true,
        "required": true
      },
      {
        "item_id": "q8",
        "text": "持续一小时以上注意力集中地看电视或小说，或收听收音机并能理解、评论或讨论其内容",
        "type": "single",
        "options": [
          {
            "label": "0 没有任何困难，能独立完成，不需他人帮助",
            "score": 0
          },
          {
            "label": "1 有些困难，需要他人指导或监督",
            "score": 1
          },
          {
            "label": "2 需要帮助才能完成，部分依赖",
            "score": 2
          },
          {
            "label": "3 本人无法完成，或完全由他人代替完成",
            "score": 3
          }
        ],
        "allow_na": true,
        "required": true
      },
      {
        "item_id": "q9",
        "text": "记得重要的时间点（如领退休金日期、按时服药、领送幼儿等）",
        "type": "single",
        "options": [
          {
            "label": "0 没有任何困难，能独立完成，不需他人帮助",
            "score": 0
          },
          {
            "label": "1 有些困难，需要他人指导或监督",
            "score": 1
          },
          {
            "label": "2 需要帮助才能完成，部分依赖",
            "score": 2
          },
          {
            "label": "3 本人无法完成，或完全由他人代替完成",
            "score": 3
          }
        ],
        "allow_na": true,
        "required": true
      },
      {
        "item_id": "q10",
        "text": "独自外出活动或走亲访友（相当于三站公共车辆的距离）",
        "type": "single",
        "options": [
          {
            "label": "0 没有任何困难，能独立完成，不需他人帮助",
            "score": 0
          },
          {
            "label": "1 有些困难，需要他人指导或监督",
            "score": 1
          },
          {
            "label": "2 需要帮助才能完成，部分依赖",
            "score": 2
          },
          {
            "label": "3 本人无法完成，或完全由他人代替完成",
            "score": 3
          }
        ],
        "allow_na": true,
        "required": true
      }
    ],
    "scoring": {
      "mode": "sum",
      "version": 1,
      "rules": [
        {
          "rule_id": "total_sum",
          "type": "sum",
          "inputs": [
            "q1",
            "q2",
            "q3",
            "q4",
            "q5",
            "q6",
            "q7",
            "q8",
            "q9",
            "q10"
          ]
        }
      ],
      "metrics": [
        {
          "key": "total",
          "label": "FAQ 总分",
          "rule_id": "total_sum",
          "unit": "分",
          "primary": true
        }
      ],
      "cutoff": {
        "metric": "total",
        "by": "total",
        "when_na": "reference_only",
        "bands": [
          {
            "min": 0,
            "max": 5,
            "ref": "0-5：手册未给出该区间的分级"
          },
          {
            "min": 6,
            "max": 8,
            "ref": "6-8：SCD 参考范围"
          },
          {
            "min": 9,
            "max": null,
            "ref": "≥9：提示 MCI（FAQ 界值）"
          }
        ]
      }
    }
  },
  "mmse": {
    "form_id": "mmse",
    "name": "简易精神状态检查（MMSE）",
    "version": 1,
    "respondent_type": "clinician",
    "source": "《4.最新量表操作说明修订版》p2-3；《1_AD临床前期SCD筛查量表》p14-15。节点：文盲 17、1-6 年 20、>6 年 24",
    "items": [
      {
        "item_id": "ori_year",
        "text": "今年是哪一年？",
        "type": "single",
        "options": [
          {
            "label": "正确",
            "score": 1
          },
          {
            "label": "错误",
            "score": 0
          }
        ],
        "required": true
      },
      {
        "item_id": "ori_season",
        "text": "现在是什么季节？",
        "type": "single",
        "options": [
          {
            "label": "正确",
            "score": 1
          },
          {
            "label": "错误",
            "score": 0
          }
        ],
        "required": true
      },
      {
        "item_id": "ori_month",
        "text": "现在是几月份？",
        "type": "single",
        "options": [
          {
            "label": "正确",
            "score": 1
          },
          {
            "label": "错误",
            "score": 0
          }
        ],
        "required": true
      },
      {
        "item_id": "ori_day",
        "text": "今天是几号？",
        "type": "single",
        "options": [
          {
            "label": "正确",
            "score": 1
          },
          {
            "label": "错误",
            "score": 0
          }
        ],
        "required": true
      },
      {
        "item_id": "ori_weekday",
        "text": "今天是星期几？",
        "type": "single",
        "options": [
          {
            "label": "正确",
            "score": 1
          },
          {
            "label": "错误",
            "score": 0
          }
        ],
        "required": true
      },
      {
        "item_id": "ori_city",
        "text": "我们现在在哪个城市？",
        "type": "single",
        "options": [
          {
            "label": "正确",
            "score": 1
          },
          {
            "label": "错误",
            "score": 0
          }
        ],
        "required": true
      },
      {
        "item_id": "ori_district",
        "text": "我们现在在哪个城区？",
        "type": "single",
        "options": [
          {
            "label": "正确",
            "score": 1
          },
          {
            "label": "错误",
            "score": 0
          }
        ],
        "required": true
      },
      {
        "item_id": "ori_street",
        "text": "我们现在在哪条街道？（单位附近的街道均算正确）",
        "type": "single",
        "options": [
          {
            "label": "正确",
            "score": 1
          },
          {
            "label": "错误",
            "score": 0
          }
        ],
        "required": true
      },
      {
        "item_id": "ori_floor",
        "text": "我们现在在第几层楼？",
        "type": "single",
        "options": [
          {
            "label": "正确",
            "score": 1
          },
          {
            "label": "错误",
            "score": 0
          }
        ],
        "required": true
      },
      {
        "item_id": "ori_place",
        "text": "我们现在在什么地方？",
        "type": "single",
        "options": [
          {
            "label": "正确",
            "score": 1
          },
          {
            "label": "错误",
            "score": 0
          }
        ],
        "required": true
      },
      {
        "item_id": "mem_ball",
        "text": "即刻回忆：皮球",
        "type": "single",
        "options": [
          {
            "label": "正确",
            "score": 1
          },
          {
            "label": "错误",
            "score": 0
          }
        ],
        "required": true
      },
      {
        "item_id": "mem_flag",
        "text": "即刻回忆：国旗",
        "type": "single",
        "options": [
          {
            "label": "正确",
            "score": 1
          },
          {
            "label": "错误",
            "score": 0
          }
        ],
        "required": true
      },
      {
        "item_id": "mem_tree",
        "text": "即刻回忆：树木",
        "type": "single",
        "options": [
          {
            "label": "正确",
            "score": 1
          },
          {
            "label": "错误",
            "score": 0
          }
        ],
        "required": true
      },
      {
        "item_id": "calc_93",
        "text": "100 - 7 = ?（连续减 7，第 1 个答案）",
        "type": "single",
        "options": [
          {
            "label": "正确",
            "score": 1
          },
          {
            "label": "错误",
            "score": 0
          }
        ],
        "required": true
      },
      {
        "item_id": "calc_86",
        "text": "93 - 7 = ?（第 2 个答案）",
        "type": "single",
        "options": [
          {
            "label": "正确",
            "score": 1
          },
          {
            "label": "错误",
            "score": 0
          }
        ],
        "required": true
      },
      {
        "item_id": "calc_79",
        "text": "86 - 7 = ?（第 3 个答案）",
        "type": "single",
        "options": [
          {
            "label": "正确",
            "score": 1
          },
          {
            "label": "错误",
            "score": 0
          }
        ],
        "required": true
      },
      {
        "item_id": "calc_72",
        "text": "79 - 7 = ?（第 4 个答案）",
        "type": "single",
        "options": [
          {
            "label": "正确",
            "score": 1
          },
          {
            "label": "错误",
            "score": 0
          }
        ],
        "required": true
      },
      {
        "item_id": "calc_65",
        "text": "72 - 7 = ?（第 5 个答案）",
        "type": "single",
        "options": [
          {
            "label": "正确",
            "score": 1
          },
          {
            "label": "错误",
            "score": 0
          }
        ],
        "required": true
      },
      {
        "item_id": "rec_ball",
        "text": "短时回忆：皮球",
        "type": "single",
        "options": [
          {
            "label": "正确",
            "score": 1
          },
          {
            "label": "错误",
            "score": 0
          }
        ],
        "required": true
      },
      {
        "item_id": "rec_flag",
        "text": "短时回忆：国旗",
        "type": "single",
        "options": [
          {
            "label": "正确",
            "score": 1
          },
          {
            "label": "错误",
            "score": 0
          }
        ],
        "required": true
      },
      {
        "item_id": "rec_tree",
        "text": "短时回忆：树木",
        "type": "single",
        "options": [
          {
            "label": "正确",
            "score": 1
          },
          {
            "label": "错误",
            "score": 0
          }
        ],
        "required": true
      },
      {
        "item_id": "naming_watch",
        "text": "命名：手表",
        "type": "single",
        "options": [
          {
            "label": "正确",
            "score": 1
          },
          {
            "label": "错误",
            "score": 0
          }
        ],
        "required": true
      },
      {
        "item_id": "naming_pencil",
        "text": "命名：铅笔",
        "type": "single",
        "options": [
          {
            "label": "正确",
            "score": 1
          },
          {
            "label": "错误",
            "score": 0
          }
        ],
        "required": true
      },
      {
        "item_id": "repeat_sentence",
        "text": "复述：大家齐心协力拉紧绳",
        "type": "single",
        "options": [
          {
            "label": "正确",
            "score": 1
          },
          {
            "label": "错误",
            "score": 0
          }
        ],
        "required": true
      },
      {
        "item_id": "read_close_eyes",
        "text": "阅读并执行：请闭上您的眼睛",
        "type": "single",
        "options": [
          {
            "label": "正确",
            "score": 1
          },
          {
            "label": "错误",
            "score": 0
          }
        ],
        "required": true
      },
      {
        "item_id": "cmd_paper",
        "text": "三步命令：右手拿纸",
        "type": "single",
        "options": [
          {
            "label": "正确",
            "score": 1
          },
          {
            "label": "错误",
            "score": 0
          }
        ],
        "required": true
      },
      {
        "item_id": "cmd_fold",
        "text": "三步命令：双手对折",
        "type": "single",
        "options": [
          {
            "label": "正确",
            "score": 1
          },
          {
            "label": "错误",
            "score": 0
          }
        ],
        "required": true
      },
      {
        "item_id": "cmd_lap",
        "text": "三步命令：放到左腿上",
        "type": "single",
        "options": [
          {
            "label": "正确",
            "score": 1
          },
          {
            "label": "错误",
            "score": 0
          }
        ],
        "required": true
      },
      {
        "item_id": "write_sentence",
        "text": "书写：写一个完整的句子",
        "type": "single",
        "options": [
          {
            "label": "正确",
            "score": 1
          },
          {
            "label": "错误",
            "score": 0
          }
        ],
        "required": true
      },
      {
        "item_id": "draw_pentagons",
        "text": "画图：照画两个五边形交叉",
        "type": "single",
        "options": [
          {
            "label": "正确",
            "score": 1
          },
          {
            "label": "错误",
            "score": 0
          }
        ],
        "required": true
      }
    ],
    "scoring": {
      "mode": "sum",
      "version": 1,
      "rules": [
        {
          "rule_id": "total_sum",
          "type": "sum",
          "inputs": [
            "ori_year",
            "ori_season",
            "ori_month",
            "ori_day",
            "ori_weekday",
            "ori_city",
            "ori_district",
            "ori_street",
            "ori_floor",
            "ori_place",
            "mem_ball",
            "mem_flag",
            "mem_tree",
            "calc_93",
            "calc_86",
            "calc_79",
            "calc_72",
            "calc_65",
            "rec_ball",
            "rec_flag",
            "rec_tree",
            "naming_watch",
            "naming_pencil",
            "repeat_sentence",
            "read_close_eyes",
            "cmd_paper",
            "cmd_fold",
            "cmd_lap",
            "write_sentence",
            "draw_pentagons"
          ]
        }
      ],
      "metrics": [
        {
          "key": "total",
          "label": "MMSE 总分",
          "rule_id": "total_sum",
          "unit": "分",
          "primary": true
        }
      ],
      "cutoff": {
        "metric": "total",
        "by": "education_years",
        "bands": [
          {
            "min": 0,
            "max": 0,
            "label": "文盲",
            "node": 17,
            "rule": "le"
          },
          {
            "min": 1,
            "max": 6,
            "label": "小学（1-6 年）",
            "node": 20,
            "rule": "le"
          },
          {
            "min": 7,
            "max": null,
            "label": "中学及以上（>6 年）",
            "node": 24,
            "rule": "le"
          }
        ]
      }
    }
  },
  "moca_b": {
    "form_id": "moca_b",
    "name": "蒙特利尔认知评估基础量表中文版（MoCA-B）",
    "version": 1,
    "respondent_type": "clinician",
    "source": "《4.最新量表操作说明修订版》p9-12（分项计分与节点）；《1_AD临床前期SCD筛查量表》p30（全表）。异常值：小于等于节点",
    "items": [
      {
        "item_id": "exec_connect",
        "text": "执行功能：数字—点交替连线，完全按顺序连完",
        "type": "single",
        "options": [
          {
            "label": "正确",
            "score": 1
          },
          {
            "label": "错误",
            "score": 0
          }
        ],
        "required": true
      },
      {
        "item_id": "recall_immediate",
        "text": "即刻回忆 5 个词（桃花/萝卜/沙发/蓝色/筷子）——回忆不计分",
        "type": "text_note",
        "scored": false
      },
      {
        "item_id": "fluency",
        "text": "词语流畅性：1 分钟内说出水果名称的个数",
        "type": "number",
        "scored": false,
        "timer_seconds": 60
      },
      {
        "item_id": "orient_time",
        "text": "定向：现在几点钟（误差 2 小时以内算正确）",
        "type": "single",
        "options": [
          {
            "label": "正确",
            "score": 1
          },
          {
            "label": "错误",
            "score": 0
          }
        ],
        "required": true
      },
      {
        "item_id": "orient_year",
        "text": "定向：哪一年",
        "type": "single",
        "options": [
          {
            "label": "正确",
            "score": 1
          },
          {
            "label": "错误",
            "score": 0
          }
        ],
        "required": true
      },
      {
        "item_id": "orient_month",
        "text": "定向：哪一月",
        "type": "single",
        "options": [
          {
            "label": "正确",
            "score": 1
          },
          {
            "label": "错误",
            "score": 0
          }
        ],
        "required": true
      },
      {
        "item_id": "orient_weekday",
        "text": "定向：星期几（必须精确）",
        "type": "single",
        "options": [
          {
            "label": "正确",
            "score": 1
          },
          {
            "label": "错误",
            "score": 0
          }
        ],
        "required": true
      },
      {
        "item_id": "orient_place",
        "text": "定向：什么地方（医院/诊所/办公室名称）",
        "type": "single",
        "options": [
          {
            "label": "正确",
            "score": 1
          },
          {
            "label": "错误",
            "score": 0
          }
        ],
        "required": true
      },
      {
        "item_id": "orient_city",
        "text": "定向：哪个城市",
        "type": "single",
        "options": [
          {
            "label": "正确",
            "score": 1
          },
          {
            "label": "错误",
            "score": 0
          }
        ],
        "required": true
      },
      {
        "item_id": "calc_pay",
        "text": "计算：用 1 元、5 元、10 元付 13 元，正确付款方式个数（0-3）",
        "type": "number",
        "score_mode": "value"
      },
      {
        "item_id": "abs_train",
        "text": "抽象：火车和轮船属于什么类别",
        "type": "single",
        "options": [
          {
            "label": "正确",
            "score": 1
          },
          {
            "label": "错误",
            "score": 0
          }
        ],
        "required": true
      },
      {
        "item_id": "abs_drum",
        "text": "抽象：锣鼓和笛子属于什么类别",
        "type": "single",
        "options": [
          {
            "label": "正确",
            "score": 1
          },
          {
            "label": "错误",
            "score": 0
          }
        ],
        "required": true
      },
      {
        "item_id": "abs_direction",
        "text": "抽象：南方和北方属于什么类别",
        "type": "single",
        "options": [
          {
            "label": "正确",
            "score": 1
          },
          {
            "label": "错误",
            "score": 0
          }
        ],
        "required": true
      },
      {
        "item_id": "recall_delayed",
        "text": "延迟回忆：自由回忆正确的词数（0-5，线索提示不计分）",
        "type": "number",
        "score_mode": "value"
      },
      {
        "item_id": "visuo_count",
        "text": "视知觉：60 秒内找出重叠图形中的物品个数",
        "type": "number",
        "scored": false,
        "timer_seconds": 60
      },
      {
        "item_id": "naming_zebra",
        "text": "命名：斑马（马/驴不得分）",
        "type": "single",
        "options": [
          {
            "label": "正确",
            "score": 1
          },
          {
            "label": "错误",
            "score": 0
          }
        ],
        "required": true
      },
      {
        "item_id": "naming_peacock",
        "text": "命名：孔雀（鸟不得分）",
        "type": "single",
        "options": [
          {
            "label": "正确",
            "score": 1
          },
          {
            "label": "错误",
            "score": 0
          }
        ],
        "required": true
      },
      {
        "item_id": "naming_tiger",
        "text": "命名：老虎（猎豹/美洲豹/黑虎不得分）",
        "type": "single",
        "options": [
          {
            "label": "正确",
            "score": 1
          },
          {
            "label": "错误",
            "score": 0
          }
        ],
        "required": true
      },
      {
        "item_id": "naming_butterfly",
        "text": "命名：蝴蝶（昆虫不得分）",
        "type": "single",
        "options": [
          {
            "label": "正确",
            "score": 1
          },
          {
            "label": "错误",
            "score": 0
          }
        ],
        "required": true
      },
      {
        "item_id": "att1_errors",
        "text": "注意（白底）：只读圆形中数字，记录错误个数",
        "type": "number",
        "scored": false
      },
      {
        "item_id": "att2_errors",
        "text": "注意（黑底）：读圆形和正方形中数字，记录错误个数",
        "type": "number",
        "scored": false
      }
    ],
    "scoring": {
      "mode": "composite",
      "version": 1,
      "rules": [
        {
          "rule_id": "sum_orient",
          "type": "sum",
          "inputs": [
            "orient_time",
            "orient_year",
            "orient_month",
            "orient_weekday",
            "orient_place",
            "orient_city"
          ]
        },
        {
          "rule_id": "sum_abs",
          "type": "sum",
          "inputs": [
            "abs_train",
            "abs_drum",
            "abs_direction"
          ]
        },
        {
          "rule_id": "sum_naming",
          "type": "sum",
          "inputs": [
            "naming_zebra",
            "naming_peacock",
            "naming_tiger",
            "naming_butterfly"
          ]
        },
        {
          "rule_id": "band_fluency",
          "type": "band",
          "input": "fluency",
          "bands": [
            {
              "max": 7,
              "score": 0
            },
            {
              "max": 12,
              "score": 1
            },
            {
              "max": null,
              "score": 2
            }
          ]
        },
        {
          "rule_id": "band_visuo",
          "type": "band",
          "input": "visuo_count",
          "bands": [
            {
              "max": 3,
              "score": 0
            },
            {
              "max": 5,
              "score": 1
            },
            {
              "max": 8,
              "score": 2
            },
            {
              "max": null,
              "score": 3
            }
          ]
        },
        {
          "rule_id": "band_att1",
          "type": "band",
          "input": "att1_errors",
          "bands": [
            {
              "max": 1,
              "score": 1
            },
            {
              "max": null,
              "score": 0
            }
          ]
        },
        {
          "rule_id": "band_att2",
          "type": "band",
          "input": "att2_errors",
          "bands": [
            {
              "max": 2,
              "score": 2
            },
            {
              "max": 3,
              "score": 1
            },
            {
              "max": null,
              "score": 0
            }
          ]
        },
        {
          "rule_id": "total_sum",
          "type": "sum",
          "inputs": [
            "exec_connect",
            "band_fluency",
            "sum_orient",
            "calc_pay",
            "sum_abs",
            "recall_delayed",
            "band_visuo",
            "sum_naming",
            "band_att1",
            "band_att2"
          ]
        }
      ],
      "metrics": [
        {
          "key": "total",
          "label": "MoCA-B 总分",
          "rule_id": "total_sum",
          "unit": "分",
          "primary": true
        }
      ],
      "cutoff": {
        "metric": "total",
        "by": "edu_level",
        "bands": [
          {
            "level": "文盲",
            "label": "文盲",
            "node": 19,
            "rule": "le"
          },
          {
            "level": "小学",
            "label": "小学",
            "node": 19,
            "rule": "le"
          },
          {
            "level": "中学",
            "label": "中学",
            "node": 22,
            "rule": "le"
          },
          {
            "level": "大学",
            "label": "大学",
            "node": 24,
            "rule": "le"
          }
        ]
      }
    }
  },
  "psqi": {
    "form_id": "psqi",
    "name": "匹茨堡睡眠质量指数（PSQI）",
    "version": 1,
    "respondent_type": "self",
    "source": "《4.最新量表操作说明修订版》p8-9：18 个计分条目组成 7 个成分，各 0-3 分，总分 0-21；等级 0-5 很好 / 6-10 还行 / 11-15 一般 / 16-21 很差",
    "items": [
      {
        "item_id": "q1",
        "text": "近一个月，您通常上床睡觉的时间是（时:分）",
        "type": "time",
        "required": true
      },
      {
        "item_id": "q2",
        "text": "近一个月，您每晚通常需要多少分钟才能入睡",
        "type": "number",
        "required": true
      },
      {
        "item_id": "q3",
        "text": "近一个月，您通常起床的时间是（时:分）",
        "type": "time",
        "required": true
      },
      {
        "item_id": "q4",
        "text": "近一个月，您每夜实际睡眠时长（小时，可填小数）",
        "type": "number",
        "required": true
      },
      {
        "item_id": "q5a",
        "text": "近一个月，因入睡困难（不能在 30 分钟内入睡）影响睡眠",
        "type": "single",
        "options": [
          {
            "label": "无",
            "score": 0
          },
          {
            "label": "小于 1 次/周",
            "score": 1
          },
          {
            "label": "1-2 次/周",
            "score": 2
          },
          {
            "label": "3 次及以上/周",
            "score": 3
          }
        ],
        "required": true
      },
      {
        "item_id": "q5b",
        "text": "近一个月，因夜间易醒或早醒影响睡眠",
        "type": "single",
        "options": [
          {
            "label": "无",
            "score": 0
          },
          {
            "label": "小于 1 次/周",
            "score": 1
          },
          {
            "label": "1-2 次/周",
            "score": 2
          },
          {
            "label": "3 次及以上/周",
            "score": 3
          }
        ],
        "required": true
      },
      {
        "item_id": "q5c",
        "text": "近一个月，因夜间去厕所影响睡眠",
        "type": "single",
        "options": [
          {
            "label": "无",
            "score": 0
          },
          {
            "label": "小于 1 次/周",
            "score": 1
          },
          {
            "label": "1-2 次/周",
            "score": 2
          },
          {
            "label": "3 次及以上/周",
            "score": 3
          }
        ],
        "required": true
      },
      {
        "item_id": "q5d",
        "text": "近一个月，因呼吸不畅影响睡眠",
        "type": "single",
        "options": [
          {
            "label": "无",
            "score": 0
          },
          {
            "label": "小于 1 次/周",
            "score": 1
          },
          {
            "label": "1-2 次/周",
            "score": 2
          },
          {
            "label": "3 次及以上/周",
            "score": 3
          }
        ],
        "required": true
      },
      {
        "item_id": "q5e",
        "text": "近一个月，因咳嗽或鼾声高影响睡眠",
        "type": "single",
        "options": [
          {
            "label": "无",
            "score": 0
          },
          {
            "label": "小于 1 次/周",
            "score": 1
          },
          {
            "label": "1-2 次/周",
            "score": 2
          },
          {
            "label": "3 次及以上/周",
            "score": 3
          }
        ],
        "required": true
      },
      {
        "item_id": "q5f",
        "text": "近一个月，因感觉冷影响睡眠",
        "type": "single",
        "options": [
          {
            "label": "无",
            "score": 0
          },
          {
            "label": "小于 1 次/周",
            "score": 1
          },
          {
            "label": "1-2 次/周",
            "score": 2
          },
          {
            "label": "3 次及以上/周",
            "score": 3
          }
        ],
        "required": true
      },
      {
        "item_id": "q5g",
        "text": "近一个月，因感觉热影响睡眠",
        "type": "single",
        "options": [
          {
            "label": "无",
            "score": 0
          },
          {
            "label": "小于 1 次/周",
            "score": 1
          },
          {
            "label": "1-2 次/周",
            "score": 2
          },
          {
            "label": "3 次及以上/周",
            "score": 3
          }
        ],
        "required": true
      },
      {
        "item_id": "q5h",
        "text": "近一个月，因做恶梦影响睡眠",
        "type": "single",
        "options": [
          {
            "label": "无",
            "score": 0
          },
          {
            "label": "小于 1 次/周",
            "score": 1
          },
          {
            "label": "1-2 次/周",
            "score": 2
          },
          {
            "label": "3 次及以上/周",
            "score": 3
          }
        ],
        "required": true
      },
      {
        "item_id": "q5i",
        "text": "近一个月，因疼痛不适影响睡眠",
        "type": "single",
        "options": [
          {
            "label": "无",
            "score": 0
          },
          {
            "label": "小于 1 次/周",
            "score": 1
          },
          {
            "label": "1-2 次/周",
            "score": 2
          },
          {
            "label": "3 次及以上/周",
            "score": 3
          }
        ],
        "required": true
      },
      {
        "item_id": "q5j",
        "text": "近一个月，因其它原因影响睡眠",
        "type": "single",
        "options": [
          {
            "label": "无",
            "score": 0
          },
          {
            "label": "小于 1 次/周",
            "score": 1
          },
          {
            "label": "1-2 次/周",
            "score": 2
          },
          {
            "label": "3 次及以上/周",
            "score": 3
          }
        ],
        "required": true
      },
      {
        "item_id": "q6",
        "text": "近一个月，您对自己的睡眠质量总体评价",
        "type": "single",
        "options": [
          {
            "label": "很好",
            "score": 0
          },
          {
            "label": "较好",
            "score": 1
          },
          {
            "label": "较差",
            "score": 2
          },
          {
            "label": "很差",
            "score": 3
          }
        ],
        "required": true
      },
      {
        "item_id": "q7",
        "text": "近一个月，您用药物催眠的情况",
        "type": "single",
        "options": [
          {
            "label": "无",
            "score": 0
          },
          {
            "label": "小于 1 次/周",
            "score": 1
          },
          {
            "label": "1-2 次/周",
            "score": 2
          },
          {
            "label": "3 次及以上/周",
            "score": 3
          }
        ],
        "required": true
      },
      {
        "item_id": "q8",
        "text": "近一个月，您在开车、吃饭或参加社会活动时难以保持清醒的情况",
        "type": "single",
        "options": [
          {
            "label": "无",
            "score": 0
          },
          {
            "label": "小于 1 次/周",
            "score": 1
          },
          {
            "label": "1-2 次/周",
            "score": 2
          },
          {
            "label": "3 次及以上/周",
            "score": 3
          }
        ],
        "required": true
      },
      {
        "item_id": "q9",
        "text": "近一个月，您做事情感到精力不足的情况",
        "type": "single",
        "options": [
          {
            "label": "没有",
            "score": 0
          },
          {
            "label": "偶尔有",
            "score": 1
          },
          {
            "label": "有时有",
            "score": 2
          },
          {
            "label": "经常有",
            "score": 3
          }
        ],
        "required": true
      },
      {
        "item_id": "q10",
        "text": "同床或同室室友的情况（不参与计分）",
        "type": "text_note",
        "scored": false
      }
    ],
    "scoring": {
      "mode": "composite",
      "version": 1,
      "rules": [
        {
          "rule_id": "b_q2",
          "type": "band",
          "input": "q2",
          "bands": [
            {
              "max": 15,
              "score": 0
            },
            {
              "max": 30,
              "score": 1
            },
            {
              "max": 60,
              "score": 2
            },
            {
              "max": null,
              "score": 3
            }
          ]
        },
        {
          "rule_id": "sum_b_parts",
          "type": "sum",
          "inputs": [
            "b_q2",
            "q5a"
          ]
        },
        {
          "rule_id": "band_b",
          "type": "band",
          "input": "sum_b_parts",
          "bands": [
            {
              "max": 0,
              "score": 0
            },
            {
              "max": 2,
              "score": 1
            },
            {
              "max": 4,
              "score": 2
            },
            {
              "max": null,
              "score": 3
            }
          ]
        },
        {
          "rule_id": "band_c",
          "type": "band",
          "input": "q4",
          "bands": [
            {
              "max": 5,
              "score": 3
            },
            {
              "max": 6,
              "score": 2
            },
            {
              "max": 7,
              "score": 1
            },
            {
              "max": null,
              "score": 0
            }
          ]
        },
        {
          "rule_id": "eff",
          "type": "formula",
          "fn": "psqi.sleep_efficiency",
          "inputs": [
            "q1",
            "q3",
            "q4"
          ]
        },
        {
          "rule_id": "band_d",
          "type": "band",
          "input": "eff",
          "bands": [
            {
              "max": 64,
              "score": 3
            },
            {
              "max": 74,
              "score": 2
            },
            {
              "max": 85,
              "score": 1
            },
            {
              "max": null,
              "score": 0
            }
          ]
        },
        {
          "rule_id": "sum_5b_5j",
          "type": "sum",
          "inputs": [
            "q5b",
            "q5c",
            "q5d",
            "q5e",
            "q5f",
            "q5g",
            "q5h",
            "q5i",
            "q5j"
          ]
        },
        {
          "rule_id": "band_e",
          "type": "band",
          "input": "sum_5b_5j",
          "bands": [
            {
              "max": 0,
              "score": 0
            },
            {
              "max": 9,
              "score": 1
            },
            {
              "max": 18,
              "score": 2
            },
            {
              "max": null,
              "score": 3
            }
          ]
        },
        {
          "rule_id": "sum_g_parts",
          "type": "sum",
          "inputs": [
            "q8",
            "q9"
          ]
        },
        {
          "rule_id": "band_g",
          "type": "band",
          "input": "sum_g_parts",
          "bands": [
            {
              "max": 0,
              "score": 0
            },
            {
              "max": 2,
              "score": 1
            },
            {
              "max": 4,
              "score": 2
            },
            {
              "max": null,
              "score": 3
            }
          ]
        },
        {
          "rule_id": "total_sum",
          "type": "sum",
          "inputs": [
            "q6",
            "band_b",
            "band_c",
            "band_d",
            "band_e",
            "q7",
            "band_g"
          ]
        }
      ],
      "metrics": [
        {
          "key": "total",
          "label": "PSQI 总分",
          "rule_id": "total_sum",
          "unit": "分",
          "primary": true
        }
      ],
      "cutoff": {
        "metric": "total",
        "by": "total",
        "bands": [
          {
            "min": 0,
            "max": 5,
            "ref": "0-5：睡眠质量很好"
          },
          {
            "min": 6,
            "max": 10,
            "ref": "6-10：睡眠质量还行"
          },
          {
            "min": 11,
            "max": 15,
            "ref": "11-15：睡眠质量一般"
          },
          {
            "min": 16,
            "max": 21,
            "ref": "16-21：睡眠质量很差"
          }
        ]
      }
    }
  },
  "scd_q9": {
    "form_id": "scd_q9",
    "name": "主观认知下降自评表（SCD-Q9）",
    "version": 1,
    "respondent_type": "self",
    "source": "《1_AD临床前期SCD筛查量表》p7；计分原文：是=1/否=0；经常=1/偶尔=0.5/从未=0；最后得分=总分",
    "items": [
      {
        "item_id": "q1",
        "text": "你认为自己有记忆问题吗？",
        "type": "single",
        "options": [
          {
            "label": "是",
            "score": 1
          },
          {
            "label": "否",
            "score": 0
          }
        ],
        "required": true
      },
      {
        "item_id": "q2",
        "text": "你回忆 3-5 天前的对话有困难吗？",
        "type": "single",
        "options": [
          {
            "label": "是",
            "score": 1
          },
          {
            "label": "否",
            "score": 0
          }
        ],
        "required": true
      },
      {
        "item_id": "q3",
        "text": "你觉得自己近两年有记忆问题吗？",
        "type": "single",
        "options": [
          {
            "label": "是",
            "score": 1
          },
          {
            "label": "否",
            "score": 0
          }
        ],
        "required": true
      },
      {
        "item_id": "q4",
        "text": "下列问题经常发生吗：忘记对个人来说重要的日期（如生日等）",
        "type": "single",
        "options": [
          {
            "label": "经常",
            "score": 1
          },
          {
            "label": "偶尔",
            "score": 0.5
          },
          {
            "label": "从未",
            "score": 0
          }
        ],
        "required": true
      },
      {
        "item_id": "q5",
        "text": "下列问题经常发生吗：忘记常用号码",
        "type": "single",
        "options": [
          {
            "label": "经常",
            "score": 1
          },
          {
            "label": "偶尔",
            "score": 0.5
          },
          {
            "label": "从未",
            "score": 0
          }
        ],
        "required": true
      },
      {
        "item_id": "q6",
        "text": "总的来说，你是否认为自己对要做的事或要说的话容易忘记？",
        "type": "single",
        "options": [
          {
            "label": "是",
            "score": 1
          },
          {
            "label": "否",
            "score": 0
          }
        ],
        "required": true
      },
      {
        "item_id": "q7",
        "text": "下列问题经常发生吗：到了商店忘记要买什么",
        "type": "single",
        "options": [
          {
            "label": "经常",
            "score": 1
          },
          {
            "label": "偶尔",
            "score": 0.5
          },
          {
            "label": "从未",
            "score": 0
          }
        ],
        "required": true
      },
      {
        "item_id": "q8",
        "text": "你认为自己的记忆力比 5 年前要差吗？",
        "type": "single",
        "options": [
          {
            "label": "是",
            "score": 1
          },
          {
            "label": "否",
            "score": 0
          }
        ],
        "required": true
      },
      {
        "item_id": "q9",
        "text": "你认为自己越来越记不住东西放哪儿了吗？",
        "type": "single",
        "options": [
          {
            "label": "是",
            "score": 1
          },
          {
            "label": "否",
            "score": 0
          }
        ],
        "required": true
      }
    ],
    "scoring": {
      "mode": "sum",
      "version": 1,
      "rules": [
        {
          "rule_id": "total_sum",
          "type": "sum",
          "inputs": [
            "q1",
            "q2",
            "q3",
            "q4",
            "q5",
            "q6",
            "q7",
            "q8",
            "q9"
          ]
        }
      ],
      "metrics": [
        {
          "key": "total",
          "label": "SCD-Q9 总分",
          "rule_id": "total_sum",
          "unit": "分",
          "primary": true
        }
      ]
    }
  }
};
