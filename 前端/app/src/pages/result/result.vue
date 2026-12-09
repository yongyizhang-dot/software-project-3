<template>
  <view class="page" v-if="ready">
    <!-- 结论区：只给参考分级，不下诊断 -->
    <view class="hero">
      <view class="hero-name">{{ schema.name }}</view>
      <view class="hero-main">
        <text class="hero-num">{{ primaryText }}</text>
        <text class="hero-unit">{{ primaryUnit }}</text>
      </view>
      <view class="hero-grade" :class="gradeClass">{{ gradeText }}</view>
      <view v-if="caveat" class="hero-caveat">{{ caveat }}</view>
    </view>

    <!-- 分项指标 -->
    <view class="card">
      <view class="card-title">分项指标</view>
      <view v-for="m in metrics" :key="m.key" class="metric">
        <text class="metric-label">{{ m.label }}</text>
        <text class="metric-value">{{ fmtVal(m.value) }}{{ m.unit }}</text>
      </view>
    </view>

    <!-- 合并卷说明（只有 CDR 有） -->
    <view v-if="mergedCount" class="card merge">
      <view class="card-title">本次计分并入 {{ mergedCount }} 份答卷</view>
      <view v-for="fid in mergedForms" :key="fid" class="merge-row">
        <text class="t-sm">{{ nameOf(fid) }}</text>
        <text class="tag ok">已并入</text>
      </view>
      <view class="note">CDR 的分数来自「医生评分卷」，另两卷是访谈记录，作为计分依据一并留痕。</view>
    </view>

    <!-- 条目明细：默认折叠 -->
    <view class="card">
      <view class="row between" @click="showDetail = !showDetail">
        <text class="card-title" style="margin: 0">条目明细（{{ itemCount }} 条<text v-if="ruleCount"> + {{ ruleCount }} 条规则</text>）</text>
        <text class="t-sm toggle">{{ showDetail ? '收起 ▲' : '展开 ▼' }}</text>
      </view>
      <view v-if="showDetail" class="detail-list">
        <view class="detail-head t-xs">
          <text class="detail-id t-mono">条目</text>
          <text class="detail-raw">作答</text>
          <text class="detail-score">得分</text>
        </view>
        <view v-for="d in detail" :key="d.key" class="detail-row" :class="d.kind">
          <text class="detail-id t-mono">{{ d.id }}</text>
          <text class="detail-raw">{{ d.raw }}</text>
          <text class="detail-score">{{ d.score }}</text>
        </view>
      </view>
    </view>

    <!-- 底部免责与操作 -->
    <view class="disclaimer">
      分数仅供医生参考，诊断结论由医生结合病史与检查判断，本系统不给出诊断。
    </view>

    <view class="bottom-bar">
      <button class="btn" @click="backToSubject">返回档案</button>
      <button class="btn primary grow" @click="reenter">修改作答</button>
    </view>
  </view>
</template>

<script>
import { getResponse, getSubject, listResponses, saveScore, getScoreByResponse } from '../../store/db.js'
import { getSchema, score, scoreMulti, metricsText } from '../../lib/scoring.js'

// 导航栏标题：取「简称 · 卷别」，避免长全名被截断；全名在页面内显示
function shortName(name) {
  const m = name.match(/（([^）]+)）(.*)$/)
  if (!m) return name
  return m[1] + (m[2] || '')
}

export default {
  data() {
    return {
      ready: false,
      responseUuid: '',
      response: null,
      subject: null,
      schema: null,
      result: null,
      showDetail: false,
      cdrMode: false,
      mergedCount: 0,
      mergedForms: []
    }
  },
  computed: {
    metrics() {
      return this.result ? this.result.metrics : []
    },
    primary() {
      return this.metrics.find((m) => m.primary) || this.metrics[0] || null
    },
    primaryText() {
      if (!this.primary) return '—'
      if (this.primary.value === null) return '无法计算'
      return this.fmtVal(this.primary.value)
    },
    primaryUnit() {
      return this.primary ? this.primary.unit || '' : ''
    },
    gradeText() {
      const g = this.result && this.result.grade
      if (g && g.text) return g.text
      // 配置了计分但没有参考分级（如 SCD-Q9 只记总分）时，不要误报“不计分”
      const mode = this.schema && this.schema.scoring ? this.schema.scoring.mode : 'none'
      if (mode === 'none') return '本卷为访谈记录，不单独计分，随 CDR 一并留档'
      return '该量表当前版本只记录总分，未设置参考分级'
    },
    gradeClass() {
      const g = this.result && this.result.grade
      if (!g) return 'gray'
      if (g.abnormal === true) return 'warn'
      if (g.abnormal === false) return 'ok'
      return 'gray'
    },
    caveat() {
      const g = this.result && this.result.grade
      return g && g.caveat ? g.caveat : ''
    },
    itemCount() {
      return this.schema ? this.schema.items.length : 0
    },
    ruleCount() {
      return (this.result && this.result.detail ? this.result.detail : []).filter((x) => x.rule_id && !x.item_id).length
    },
    detail() {
      if (!this.result) return []
      const base = this.schema.items.map((it) => {
        const d = (this.result.detail || []).find((x) => x.item_id === it.item_id) || {}
        let raw = '—'
        if (d.state === 'na') raw = '不适用'
        else if (d.state === 'unanswered') raw = '未答'
        else if (d.option) raw = d.option
        else if (d.raw !== null && d.raw !== undefined && d.raw !== '') raw = String(d.raw)
        return {
          key: it.item_id,
          id: it.item_id,
          raw,
          score: d.score === null || d.score === undefined ? (it.scored === false ? '不计分' : '—') : String(d.score),
          kind: d.state === 'na' ? 'na' : ''
        }
      })
      // 计分规则留痕（CDR 的 global / sb 之类）
      const rules = (this.result.detail || [])
        .filter((x) => x.rule_id && !x.item_id)
        .map((x) => ({
          key: 'rule:' + x.rule_id,
          id: x.rule_id,
          raw: x.type || '规则',
          score: x.value === null || x.value === undefined ? '—' : String(x.value),
          kind: 'rule'
        }))
      return base.concat(rules)
    }
  },
  onLoad(query) {
    this.responseUuid = query.response
    this.cdrMode = query.cdr === '1'
    this.load()
  },
  methods: {
    load() {
      this.response = getResponse(this.responseUuid)
      if (!this.response) {
        uni.showToast({ title: '答卷不存在', icon: 'none' })
        return
      }
      this.schema = getSchema(this.response.form_id)
      this.subject = getSubject(this.response.subject_uuid)
      uni.setNavigationBarTitle({ title: shortName(this.schema.name) })

      const saved = getScoreByResponse(this.responseUuid)
      if (saved && saved.metrics) {
        this.result = saved
      } else {
        this.compute()
      }
      // CDR 合并卷：以受试者卷 / 知情者卷 / 医生评分卷三份实际归档的答卷为准
      if (this.cdrMode) {
        const all = listResponses(this.response.subject_uuid)
        this.mergedForms = ['cdr_patient', 'cdr_informant', 'cdr_rating'].filter((f) =>
          all.some((r) => r.form_id === f)
        )
      }
      this.mergedCount = this.cdrMode ? this.mergedForms.length : 0
      this.ready = true
    },
    compute() {
      const subjectUuid = this.response.subject_uuid
      if (this.cdrMode) {
        // CDR：把受试者卷 / 知情者卷 / 医生评分卷一起交给引擎合并
        const all = listResponses(subjectUuid)
        const want = ['cdr_patient', 'cdr_informant', 'cdr_rating']
        const inputs = want.map((f) => all.filter((r) => r.form_id === f).sort((a, b) => (a.updated_at < b.updated_at ? 1 : -1))[0]).filter(Boolean)
        const res = scoreMulti('cdr_rating', inputs, this.subject)
        this.result = res
        saveScore({ ...res, subject_uuid: subjectUuid, response_uuid: this.responseUuid })
        return
      }
      const res = score(this.response.form_id, this.response.answers || [], this.subject)
      this.result = res
      saveScore({ ...res, subject_uuid: subjectUuid, response_uuid: this.responseUuid })
    },
    nameOf(formId) {
      try {
        return getSchema(formId).name
      } catch (e) {
        return formId
      }
    },
    fmtVal(v) {
      if (v === null || v === undefined) return '—'
      const n = Number(v)
      if (!Number.isFinite(n)) return '—'
      return Number.isInteger(n) ? String(n) : String(Number(n.toFixed(2)))
    },
    backToSubject() {
      uni.redirectTo({ url: '/pages/subject/subject?uuid=' + this.response.subject_uuid })
    },
    reenter() {
      const fid = this.response.form_id
      const bundle = this.cdrMode ? '&bundle=cdr' : ''
      const first = this.cdrMode ? 'cdr_patient' : fid
      uni.redirectTo({ url: '/pages/form/form?subject=' + this.response.subject_uuid + '&form=' + first + bundle })
    }
  }
}
</script>

<style scoped>
.hero {
  background: #fff;
  margin: 12px 14px;
  border-radius: 14px;
  padding: 18px 16px;
}
.hero-name {
  font-size: 15px;
  color: var(--c-text-2);
}
.hero-main {
  display: flex;
  align-items: baseline;
  gap: 6px;
  margin-top: 8px;
}
.hero-num {
  font-size: 44px;
  font-weight: 700;
  color: var(--c-text);
  line-height: 1.1;
}
.hero-unit {
  font-size: 18px;
  color: var(--c-text-2);
}
.hero-grade {
  margin-top: 12px;
  font-size: 16px;
  line-height: 1.6;
  padding: 10px 12px;
  border-radius: 10px;
}
.hero-grade.ok {
  background: var(--c-ok-bg);
  color: var(--c-ok);
}
.hero-grade.warn {
  background: var(--c-warn-bg);
  color: var(--c-warn);
}
.hero-grade.gray {
  background: #f2f4f7;
  color: var(--c-text-2);
}
.hero-caveat {
  margin-top: 8px;
  font-size: 13px;
  color: var(--c-text-3);
}

.metric {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 11px 0;
  border-bottom: 1px solid var(--c-line-2);
}
.metric:last-child {
  border-bottom: none;
}
.metric-label {
  font-size: 16px;
  color: var(--c-text-2);
}
.metric-value {
  font-size: 19px;
  font-weight: 600;
  color: var(--c-text);
}

.merge-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 0;
  border-bottom: 1px solid var(--c-line-2);
}
.note {
  margin-top: 8px;
  font-size: 13px;
  line-height: 1.6;
  color: var(--c-text-3);
}

.toggle {
  color: var(--c-primary);
}
.detail-list {
  margin-top: 10px;
}
.detail-row,
.detail-head {
  display: flex;
  align-items: center;
  padding: 7px 0;
  border-bottom: 1px solid var(--c-line-2);
}
.detail-row.na {
  background: #f7f8fa;
}
.detail-row.rule {
  background: var(--c-primary-weak);
}
.detail-id {
  width: 96px;
  font-size: 12px;
  color: var(--c-text-3);
  flex-shrink: 0;
}
.detail-raw {
  flex: 1;
  font-size: 14px;
  color: var(--c-text);
}
.detail-score {
  width: 56px;
  text-align: right;
  font-size: 14px;
  font-weight: 600;
  color: var(--c-text);
}

.disclaimer {
  padding: 8px 18px 20px;
  font-size: 13px;
  line-height: 1.7;
  color: var(--c-text-3);
}
</style>
