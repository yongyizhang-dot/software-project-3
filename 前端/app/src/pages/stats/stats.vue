<template>
  <view class="page">
    <!-- 筛选 -->
    <view class="filter">
      <view class="frow">
        <text class="fk">量表</text>
        <picker :range="formNames" :value="formIndex" @change="onFormChange">
          <view class="fpick">{{ formNames[formIndex] }}</view>
        </picker>
      </view>
      <view class="frow">
        <text class="fk">时间</text>
        <picker :range="rangeNames" :value="rangeIndex" @change="onRangeChange">
          <view class="fpick">{{ rangeNames[rangeIndex] }}</view>
        </picker>
      </view>
      <view class="frow">
        <text class="fk">受试者</text>
        <input class="finput" v-model="keyword" placeholder="姓名或编号，留空为全部" placeholder-class="ph" />
      </view>
    </view>

    <!-- 汇总 -->
    <view class="card">
      <view class="row between">
        <text class="card-title" style="margin: 0">填写份数</text>
        <text class="t-xs">共 {{ scopeCount }} 份</text>
      </view>
      <view v-for="r in counts" :key="r.form_id" class="count-row">
        <text class="count-name">{{ r.short }}</text>
        <view class="count-bar">
          <view class="count-fill" :style="{ width: r.percent + '%' }"></view>
        </view>
        <text class="count-num">{{ r.n }}</text>
      </view>
      <view v-if="!rows.length" class="empty">该条件下没有答卷</view>
    </view>

    <!-- 分数分布 -->
    <view class="card">
      <view class="row between">
        <text class="card-title" style="margin: 0">分数分布</text>
        <text class="t-xs">{{ currentFormName }}</text>
      </view>
      <view class="dist">
        <view v-for="b in dist" :key="b.label" class="dist-col">
          <text class="dist-num">{{ b.n }}</text>
          <view class="dist-bar" :style="{ height: b.h + 'px' }"></view>
          <text class="dist-label">{{ b.label }}</text>
        </view>
      </view>
      <view v-if="!distTotal" class="empty">没有可统计的分数</view>
    </view>

    <!-- 明细 -->
    <view class="card">
      <view class="row between">
        <text class="card-title" style="margin: 0">答卷明细</text>
        <text class="t-xs export" @click="exportCsv">导出 CSV</text>
      </view>
      <view v-if="!rows.length" class="empty">暂无数据</view>
      <view
        v-for="r in rows"
        :key="r.response_uuid"
        class="drow"
        @click="openResult(r.response_uuid)"
      >
        <view class="grow">
          <view class="row">
            <text class="dname">{{ r.subjectName }}</text>
            <text class="t-xs t-mono">{{ r.global_id }}</text>
          </view>
          <view class="t-xs dmeta">
            {{ r.formName }} · {{ r.timeText }} · {{ r.eduText }}
          </view>
        </view>
        <text class="dscore">{{ r.scoreText }}</text>
      </view>
    </view>

    <view class="note">
      统计只做描述：份数、均分、最低最高与分布，不输出诊断结论。
    </view>
  </view>
</template>

<script>
import { listResponses, listSubjects, getSubject, getScoreByResponse } from '../../store/db.js'
import { listForms, getSchema, score, metricsText, CDR_BUNDLE } from '../../lib/scoring.js'

const CDR_FAMILY = [CDR_BUNDLE.patient, CDR_BUNDLE.informant, CDR_BUNDLE.rating]

const RANGES = [
  { key: 'all', label: '全部时间' },
  { key: '7d', label: '近 7 天' },
  { key: '30d', label: '近 30 天' }
]

export default {
  data() {
    return {
      forms: listForms(),
      formIndex: 0,
      rangeNames: RANGES.map((r) => r.label),
      rangeIndex: 0,
      keyword: '',
      allRows: []
    }
  },
  computed: {
    formNames() {
      return this.forms.map((f) => f.name)
    },
    currentFormName() {
      return this.formNames[this.formIndex] || '全部量表'
    },
    rows() {
      const formId = this.forms[this.formIndex] ? this.forms[this.formIndex].form_id : null
      const range = RANGES[this.rangeIndex].key
      const k = this.keyword.trim()
      let list = this.allRows
      if (range !== 'all') {
        const days = range === '7d' ? 7 : 30
        const since = new Date(Date.now() - days * 86400000).toISOString()
        list = list.filter((r) => (r.updated_at || '') >= since)
      }
      if (k) {
        list = list.filter((r) => (r.subjectName || '').indexOf(k) >= 0 || (r.global_id || '').indexOf(k) >= 0)
      }
      // 量表筛选只筛明细，份数统计用筛后的全量表分布
      return formId ? list.filter((r) => r.form_id === formId) : list
    },
    scopeRows() {
      // 时间 / 受试者筛选后的全部量表答卷，用于份数统计
      const range = RANGES[this.rangeIndex].key
      const k = this.keyword.trim()
      let list = this.allRows
      if (range !== 'all') {
        const days = range === '7d' ? 7 : 30
        const since = new Date(Date.now() - days * 86400000).toISOString()
        list = list.filter((r) => (r.updated_at || '') >= since)
      }
      if (k) {
        list = list.filter((r) => (r.subjectName || '').indexOf(k) >= 0 || (r.global_id || '').indexOf(k) >= 0)
      }
      return list
    },
    counts() {
      // CDR 三卷（受试者/知情者/医生）算一份评定，不能按答卷条数重复计
      const fam = (id) => (CDR_FAMILY.indexOf(id) >= 0 ? 'cdr_rating' : id)
      const caseSet = (id) => {
        const set = new Set()
        this.scopeRows.forEach((r) => {
          if (fam(r.form_id) === id) set.add(r.subject_uuid)
        })
        return set
      }
      const sizes = this.forms.map((f) => caseSet(f.form_id).size)
      const max = Math.max(1, ...sizes)
      return this.forms.map((f) => {
        const n = caseSet(f.form_id).size
        // 名称列窄，用括号里的简称（SCD-Q9 / MMSE / CDR …）
        const m = f.name.match(/（([^）]+)）/)
        return { form_id: f.form_id, short: m ? m[1] : f.name, name: f.name, n, percent: Math.round((n / max) * 100) }
      })
    },
    scopeCount() {
      // 同样按「评定份数」而非答卷条数汇总
      const fam = (id) => (CDR_FAMILY.indexOf(id) >= 0 ? 'cdr_rating' : id)
      const set = new Set()
      this.scopeRows.forEach((r) => set.add(fam(r.form_id) + '|' + r.subject_uuid))
      return set.size
    },
    distTotal() {
      return this.rows.filter((r) => typeof r.scoreValue === 'number').length
    },
    dist() {
      const vals = this.rows.map((r) => r.scoreValue).filter((v) => typeof v === 'number')
      if (!vals.length) return []
      const max = Math.max(...vals)
      const step = max <= 10 ? 1 : max <= 30 ? 5 : 10
      const buckets = []
      for (let lo = 0; lo <= max + 1e-9; lo += step) {
        const hi = lo + step
        const n = vals.filter((v) => v >= lo && v < hi).length
        buckets.push({ label: lo + '–' + (hi - 1), n })
      }
      const maxN = Math.max(1, ...buckets.map((b) => b.n))
      return buckets.map((b) => ({ ...b, h: Math.max(3, Math.round((b.n / maxN) * 72)) }))
    }
  },
  onShow() {
    this.reload()
  },
  methods: {
    reload() {
      const subjects = listSubjects()
      const map = new Map(subjects.map((s) => [s.uuid, s]))
      this.allRows = listResponses().map((r) => {
        const s = map.get(r.subject_uuid) || getSubject(r.subject_uuid) || {}
        let scoreText = '—'
        let scoreValue = null
        const saved = getScoreByResponse(r.response_uuid)
        let sc = saved
        if (!sc || !sc.metrics) {
          try {
            const schema = getSchema(r.form_id)
            if (schema.scoring.mode !== 'none') sc = score(r.form_id, r.answers || [], s)
          } catch (e) {
            sc = null
          }
        }
        if (sc && sc.metrics) {
          const primary = sc.metrics.find((m) => m.primary) || sc.metrics[0]
          scoreValue = primary && typeof primary.value === 'number' ? primary.value : null
          scoreText = metricsText(sc)
        } else {
          scoreText = '访谈记录'
        }
        return {
          response_uuid: r.response_uuid,
          form_id: r.form_id,
          formName: this.nameOf(r.form_id),
          subjectName: s.name || '（已删除）',
          global_id: s.global_id || '',
          eduText: s.edu_years === 0 ? '文盲' : s.edu_years ? s.edu_years + ' 年' : '教育未填',
          updated_at: r.updated_at || '',
          timeText: (r.updated_at || '').slice(0, 10),
          scoreText,
          scoreValue
        }
      })
    },
    nameOf(formId) {
      try {
        return getSchema(formId).name
      } catch (e) {
        return formId
      }
    },
    onFormChange(e) {
      this.formIndex = Number(e.detail.value)
    },
    onRangeChange(e) {
      this.rangeIndex = Number(e.detail.value)
    },
    openResult(id) {
      uni.navigateTo({ url: '/pages/result/result?response=' + id })
    },
    exportCsv() {
      if (!this.rows.length) {
        uni.showToast({ title: '没有可导出的数据', icon: 'none' })
        return
      }
      const head = ['受试者编号', '姓名', '量表', '作答时间', '教育', '分数']
      const lines = [head.join(',')]
      this.rows.forEach((r) => {
        lines.push([r.global_id, r.subjectName, r.formName, r.updated_at.slice(0, 19).replace('T', ' '), r.eduText, r.scoreText].join(','))
      })
      const text = '\ufeff' + lines.join('\r\n')
      if (typeof document !== 'undefined' && typeof Blob !== 'undefined') {
        const blob = new Blob([text], { type: 'text/csv;charset=utf-8' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = 'AD量表_统计_' + Date.now() + '.csv'
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        setTimeout(() => URL.revokeObjectURL(url), 2000)
        uni.showToast({ title: '已导出 CSV', icon: 'none' })
        return
      }
      uni.setClipboardData({ data: text })
    }
  }
}
</script>

<style scoped>
.filter {
  background: #fff;
  padding: 4px 14px;
  border-bottom: 1px solid var(--c-line);
}
.frow {
  display: flex;
  align-items: center;
  min-height: 50px;
  border-bottom: 1px solid var(--c-line-2);
}
.frow:last-child {
  border-bottom: none;
}
.fk {
  width: 82px;
  font-size: 16px;
  color: var(--c-text-2);
}
.fpick {
  font-size: 16px;
  color: var(--c-text);
  min-width: 200px;
}
.finput {
  flex: 1;
  height: 44px;
  font-size: 16px;
}
.ph {
  color: var(--c-text-3);
}

.count-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 7px 0;
}
.count-name {
  width: 84px;
  font-size: 14px;
  color: var(--c-text-2);
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.count-bar {
  flex: 1;
  height: 10px;
  background: #eef1f4;
  border-radius: 5px;
  overflow: hidden;
}
.count-fill {
  height: 100%;
  background: var(--c-primary);
  border-radius: 5px;
}
.count-num {
  width: 36px;
  text-align: right;
  font-size: 15px;
  font-weight: 600;
  color: var(--c-text);
}

.dist {
  display: flex;
  align-items: flex-end;
  gap: 6px;
  height: 128px;
  padding-top: 10px;
}
.dist-col {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  gap: 4px;
}
.dist-num {
  font-size: 12px;
  color: var(--c-text-2);
}
.dist-bar {
  width: 100%;
  max-width: 34px;
  background: var(--c-primary);
  border-radius: 3px 3px 0 0;
}
.dist-label {
  font-size: 11px;
  color: var(--c-text-3);
}

.export {
  color: var(--c-primary);
}
.drow {
  display: flex;
  align-items: center;
  padding: 11px 0;
  border-bottom: 1px solid var(--c-line-2);
}
.drow:last-child {
  border-bottom: none;
}
.dname {
  font-size: 17px;
  font-weight: 500;
  color: var(--c-text);
  margin-right: 8px;
}
.dmeta {
  margin-top: 4px;
}
.dscore {
  font-size: 17px;
  font-weight: 600;
  color: var(--c-primary);
  margin-left: 10px;
}
.note {
  padding: 4px 18px 20px;
  font-size: 13px;
  line-height: 1.7;
  color: var(--c-text-3);
}
</style>
