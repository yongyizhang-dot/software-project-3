<template>
  <view class="page" v-if="schema">
    <!-- 顶部：量表名 + 当前作答人 + 进度 -->
    <view class="head">
      <view class="head-top">
        <text class="tag" :class="roleTagClass">{{ respondentLabel }}</text>
        <text class="head-count">{{ schema.items.length }} 题</text>
      </view>
      <view class="head-tip">{{ respondentTip }}</view>
      <view class="head-prog">
        <view class="bar grow"><i :style="{ width: progress.percent + '%' }"></i></view>
        <text class="head-prog-txt">第 {{ pageIndex + 1 }} / {{ pages.length }} 屏 · 已填 {{ progress.answered + progress.na }} / {{ progress.total }}</text>
      </view>
      <view v-if="bundleTip" class="bundle-tip">{{ bundleTip }}</view>
    </view>

    <!-- 中部：按条目高度自动分屏，2–3 选项横排，一屏 2–5 题 -->
    <view class="items">
      <view v-for="item in pageItems" :key="item.item_id" class="item">
        <view class="stem">
          <text class="stem-no">{{ indexOf(item) }}.</text>
          <text class="stem-text">{{ item.text }}</text>
          <text v-if="!item.required" class="tag gray">选填</text>
        </view>

        <!-- 单选：大按钮，不用原生单选圈（点选目标 ≥48dp） -->
        <view v-if="item.type === 'single'" class="opts" :class="{ h: isRow(item) }">
          <view
            v-for="opt in item.options"
            :key="opt.label"
            class="opt"
            :class="{ on: picked(item) === opt.label, dim: stateOf(item) === 'na' }"
            @click="pick(item, opt.label)"
          >
            <text class="opt-label">{{ opt.label }}</text>
          </view>
        </view>

        <!-- 数值题 -->
        <view v-else-if="item.type === 'number'" class="num-wrap">
          <input
            class="num-input"
            type="digit"
            :value="valueOf(item)"
            :placeholder="'请输入数字' + (item.timer_seconds ? '（限时 ' + item.timer_seconds + ' 秒）' : '')"
            placeholder-class="ph"
            @input="onNumber(item, $event)"
          />
          <view v-if="item.timer_seconds" class="timer" @click="toggleTimer(item)">
            <text class="timer-txt" :class="{ red: timerLeft(item) <= 10 && timerRunning[item.item_id] }">
              {{ timerRunning[item.item_id] ? fmt(timerLeft(item)) : '计时' }}
            </text>
          </view>
        </view>

        <!-- 时间题（时:分） -->
        <view v-else-if="item.type === 'time'" class="num-wrap">
          <input
            class="num-input"
            type="text"
            :value="valueOf(item)"
            placeholder="如 22:30"
            placeholder-class="ph"
            @input="onNumber(item, $event)"
          />
        </view>

        <!-- 描述类条目不参与计分，只记录 -->
        <view v-else-if="item.type === 'text_note'" class="note-wrap">
          <textarea
            class="note-input"
            :value="valueOf(item)"
            placeholder="记录访谈内容（不参与计分）"
            placeholder-class="ph"
            auto-height
            @input="onNumber(item, $event)"
          />
        </view>

        <!-- 不适用：独立按钮，点击后整题变灰 -->
        <view
          v-if="item.allow_na"
          class="na-btn"
          :class="{ on: stateOf(item) === 'na' }"
          @click="toggleNa(item)"
        >
          <text>不适用（该题不适用于本受试者）</text>
        </view>
      </view>
    </view>

    <!-- 底部：上一屏 / 下一屏 / 提交 -->
    <view class="bottom-bar">
      <button class="btn" @click="prevPage" :disabled="pageIndex === 0">上一屏</button>
      <button
        v-if="pageIndex < totalPages - 1"
        class="btn primary grow"
        @click="nextPage"
      >下一屏</button>
      <button
        v-else
        class="btn primary grow"
        @click="submit"
      >{{ isLastStep ? '提交并查看结果' : '提交本卷，进入下一卷' }}</button>
    </view>
  </view>
</template>

<script>
import { getSubject, saveResponse, findResponse, uuid, nowISO } from '../../store/db.js'
import { getSchema, RESPONDENT_LABEL, RESPONDENT_TIP, progressOf, toAnswerMap } from '../../lib/scoring.js'

const CDR_NEXT = { cdr_patient: 'cdr_informant', cdr_informant: 'cdr_rating', cdr_rating: null }

// 导航栏标题：太长会截断，取「简称 · 卷别」（如 CDR · 医生评分卷），全名在页面顶部显示
function shortName(name) {
  const m = name.match(/（([^）]+)）(.*)$/)
  if (!m) return name
  return m[1] + (m[2] || '')
}

export default {
  data() {
    return {
      subjectUuid: '',
      formId: '',
      bundle: '',
      schema: null,
      subject: null,
      answers: {},
      pageIndex: 0,
      responseUuid: '',
      timerRunning: {},
      timerLeftMap: {}
    }
  },
  computed: {
    /* 分屏：按条目“视觉高度权重”累积，避免一屏 4 题时尾题被底栏压住 */
    pages() {
      if (!this.schema) return [[]]
      const CAP = 560 // 可用高度约 646px，留 86px 余量吸收字体/机型差异
      const out = []
      let cur = []
      let w = 0
      this.schema.items.forEach((it) => {
        const iw = this.weightOf(it) + 12 // margin-bottom
        if (cur.length && w + iw > CAP + 1e-6) {
          out.push(cur)
          cur = []
          w = 0
        }
        cur.push(it)
        w += iw
        if (w >= CAP - 1e-6) {
          out.push(cur)
          cur = []
          w = 0
        }
      })
      if (cur.length) out.push(cur)
      return out.length ? out : [[]]
    },
    totalPages() {
      return this.pages.length
    },
    pageItems() {
      return this.pages[this.pageIndex] || []
    },
    answerMap() {
      return this.answers
    },
    progress() {
      return this.schema ? progressOf(this.schema, this.answers) : { total: 0, answered: 0, na: 0, percent: 0 }
    },
    respondentLabel() {
      if (!this.schema) return ''
      if (this.formId === 'cdr_patient') return '受试者访谈'
      return RESPONDENT_LABEL[this.schema.respondent_type]
    },
    respondentTip() {
      if (!this.schema) return ''
      // CDR 受试者访谈卷虽然是 self 类型，但实际是医生提问、医生勾选，不能照抄自评的提示语
      if (this.formId === 'cdr_patient') return '由医生按访谈提纲提问，答案由医生勾选或记录'
      return RESPONDENT_TIP[this.schema.respondent_type]
    },
    roleTagClass() {
      if (!this.schema) return ''
      return this.schema.respondent_type === 'informant' ? 'warn' : ''
    },
    bundleTip() {
      if (this.bundle !== 'cdr') return ''
      const order = { cdr_patient: '第 1 卷 / 共 3 卷：受试者访谈', cdr_informant: '第 2 卷 / 共 3 卷：知情者访谈（受试者需回避）', cdr_rating: '第 3 卷 / 共 3 卷：医生六域评分' }
      return order[this.formId] || ''
    },
    isLastStep() {
      return this.bundle !== 'cdr' || this.formId === 'cdr_rating'
    }
  },
  onLoad(query) {
    this.subjectUuid = query.subject
    this.formId = query.form
    this.bundle = query.bundle || ''
    this.subject = getSubject(this.subjectUuid)
    this.schema = getSchema(this.formId)
    uni.setNavigationBarTitle({ title: shortName(this.schema.name) })

    // 继续填写：同一受试者 + 同一量表已有答卷则载入原答案
    const exist = findResponse(this.subjectUuid, this.formId)
    if (exist) {
      this.responseUuid = exist.response_uuid
      this.answers = toAnswerMap(exist.answers || [])
    } else {
      this.responseUuid = uuid()
      this.answers = {}
    }
  },
  methods: {
    /* 粗估一条题目渲染后的高度（px），用于分屏；误差由 CAP 留白吸收 */
    weightOf(item) {
      let h = 67 // 卡片内边距 + 题干行
      const lines = Math.ceil((item.text || '').length / 18)
      if (lines > 1) h += (lines - 1) * 27
      if (item.type === 'single') {
        const rows = this.isRow(item) ? 1 : (item.options || []).length
        h += rows * 52 + (rows - 1) * 8
      } else if (item.type === 'number' || item.type === 'time') {
        h += 52
      } else if (item.type === 'text_note') {
        h += 100
      } else {
        h += 60
      }
      if (item.allow_na) h += 54
      return h
    },
    /* 选项短且不超过 3 个时横排，省一半高度 */
    isRow(item) {
      const opts = item.options || []
      if (!opts.length || opts.length > 3) return false
      const longest = Math.max(...opts.map((o) => (o.label || '').length))
      return longest <= 4
    },
    indexOf(item) {
      return this.schema.items.findIndex((i) => i.item_id === item.item_id) + 1
    },
    stateOf(item) {
      const a = this.answers[item.item_id]
      return a && a.state ? a.state : 'unanswered'
    },
    valueOf(item) {
      const a = this.answers[item.item_id]
      return a && a.value !== undefined && a.value !== null ? a.value : ''
    },
    picked(item) {
      return this.stateOf(item) === 'answered' ? this.valueOf(item) : ''
    },
    setAnswer(item, state, value) {
      this.answers = {
        ...this.answers,
        [item.item_id]: { item_id: item.item_id, state, value: value === undefined ? null : value }
      }
    },
    pick(item, label) {
      this.setAnswer(item, 'answered', label)
    },
    onNumber(item, e) {
      const v = e.detail.value
      if (v === '' || v === null || v === undefined) {
        this.setAnswer(item, 'unanswered', null)
      } else {
        this.setAnswer(item, 'answered', v)
      }
    },
    toggleNa(item) {
      if (this.stateOf(item) === 'na') {
        this.setAnswer(item, 'unanswered', null)
      } else {
        // NA 绝不存 0 分：value 置空，state 标 na
        this.setAnswer(item, 'na', null)
      }
    },
    toggleTimer(item) {
      const id = item.item_id
      if (this.timerRunning[id]) {
        this.timerRunning = { ...this.timerRunning, [id]: false }
        if (this._timerId) clearInterval(this._timerId)
        return
      }
      this.timerRunning = { ...this.timerRunning, [id]: true }
      this.timerLeftMap = { ...this.timerLeftMap, [id]: item.timer_seconds }
      clearInterval(this._timerId)
      this._timerId = setInterval(() => {
        const left = (this.timerLeftMap[id] || 0) - 1
        this.timerLeftMap = { ...this.timerLeftMap, [id]: left }
        if (left <= 0) {
          clearInterval(this._timerId)
          this.timerRunning = { ...this.timerRunning, [id]: false }
          uni.showToast({ title: '时间到', icon: 'none' })
        }
      }, 1000)
    },
    timerLeft(item) {
      const v = this.timerLeftMap[item.item_id]
      return v === undefined ? item.timer_seconds : v
    },
    fmt(sec) {
      const s = Math.max(0, sec)
      const m = Math.floor(s / 60)
      const r = s % 60
      return m + ':' + String(r).padStart(2, '0')
    },
    prevPage() {
      if (this.pageIndex > 0) {
        this.pageIndex--
        uni.pageScrollTo({ scrollTop: 0, duration: 0 })
      }
    },
    nextPage() {
      // 本屏必填项校验（E1 拦截）
      const missing = this.pageItems.filter((it) => it.required && this.stateOf(it) === 'unanswered')
      if (missing.length) {
        uni.showToast({ title: '本屏还有 ' + missing.length + ' 题未作答', icon: 'none' })
        return
      }
      if (this.pageIndex < this.totalPages - 1) {
        this.pageIndex++
        uni.pageScrollTo({ scrollTop: 0, duration: 0 })
      }
    },
    doSave() {
      const answerArray = Object.keys(this.answers).map((k) => this.answers[k])
      const record = {
        response_uuid: this.responseUuid,
        subject_uuid: this.subjectUuid,
        form_id: this.formId,
        form_version: this.schema.version,
        scoring_version: this.schema.scoring ? this.schema.scoring.version : this.schema.version,
        respondent_type: this.schema.respondent_type,
        answers: answerArray,
        status: 'submitted',
        updated_at: nowISO()
      }
      saveResponse(record)
      return record
    },
    submit() {
      if (this._timerId) clearInterval(this._timerId)
      const missingAll = this.schema.items.filter((it) => it.required && this.stateOf(it) === 'unanswered')
      if (missingAll.length) {
        // 跳到第一个漏项所在屏
        const firstId = missingAll[0].item_id
        const target = this.pages.findIndex((pg) => pg.some((it) => it.item_id === firstId))
        this.pageIndex = target < 0 ? 0 : target
        const no = this.schema.items.findIndex((it) => it.item_id === firstId) + 1
        uni.showModal({
          title: '还有必填项未作答',
          content: '共 ' + missingAll.length + ' 题未答，已跳到第 ' + no + ' 题所在屏。',
          showCancel: false
        })
        return
      }
      const rec = this.doSave()

      // CDR 三卷连做
      if (this.bundle === 'cdr' && CDR_NEXT[this.formId]) {
        uni.redirectTo({
          url: '/pages/form/form?subject=' + this.subjectUuid + '&form=' + CDR_NEXT[this.formId] + '&bundle=cdr'
        })
        return
      }

      // CDR 最后一卷：把三卷一起交给结果页做合并计分
      uni.redirectTo({
        url: '/pages/result/result?response=' + rec.response_uuid + (this.bundle === 'cdr' ? '&cdr=1&subject=' + this.subjectUuid : '')
      })
    }
  }
}
</script>

<style scoped>
.head {
  background: #fff;
  padding: 12px 14px 14px;
  border-bottom: 1px solid var(--c-line);
}
.head-top {
  display: flex;
  align-items: center;
  gap: 8px;
}
.head-count {
  margin-left: auto;
  font-size: 14px;
  color: var(--c-text-3);
}
.head-tip {
  margin-top: 6px;
  font-size: 14px;
  color: var(--c-warn);
}
.head-prog {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 10px;
}
.head-prog-txt {
  font-size: 13px;
  color: var(--c-text-3);
  width: 190px;
  text-align: right;
}
.bundle-tip {
  margin-top: 8px;
  font-size: 13px;
  color: var(--c-primary);
  background: var(--c-primary-weak);
  border-radius: 6px;
  padding: 6px 8px;
}

.items {
  padding: 10px 14px 0;
}
.item {
  background: #fff;
  border-radius: 12px;
  padding: 14px;
  margin-bottom: 12px;
}
.stem {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  margin-bottom: 12px;
}
.stem-no {
  font-size: 16px;
  font-weight: 600;
  color: var(--c-primary);
  padding-top: 2px;
  width: 26px;
  flex-shrink: 0;
}
.stem-text {
  flex: 1;
  font-size: 18px;
  line-height: 1.5;
  color: var(--c-text);
}

.opts {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
/* 短选项横排（是/否/正确/错误） */
.opts.h {
  flex-direction: row;
}
.opts.h .opt {
  flex: 1;
  justify-content: center;
}
.opt {
  min-height: 52px;
  display: flex;
  align-items: center;
  padding: 8px 14px;
  border: 1.5px solid var(--c-line);
  border-radius: 10px;
  background: #fff;
}
.opt.on {
  border-color: var(--c-primary);
  background: var(--c-primary-weak);
}
.opt.on .opt-label {
  color: var(--c-primary);
  font-weight: 600;
}
.opt.dim {
  opacity: 0.4;
}
.opt-label {
  font-size: 17px;
  line-height: 1.4;
  color: var(--c-text);
}

.num-wrap {
  display: flex;
  gap: 10px;
  align-items: center;
}
.num-input {
  flex: 1;
  height: 52px;
  border: 1.5px solid var(--c-line);
  border-radius: 10px;
  padding: 0 14px;
  font-size: 19px;
}
.timer {
  width: 92px;
  height: 52px;
  border: 1.5px solid var(--c-primary);
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.timer-txt {
  font-size: 17px;
  color: var(--c-primary);
  font-family: 'Cascadia Mono', Consolas, monospace;
}
.timer-txt.red {
  color: var(--c-danger);
  font-weight: 700;
}

.note-wrap {
  border: 1.5px dashed var(--c-line-strong);
  border-radius: 10px;
  padding: 10px;
}
.note-input {
  width: 100%;
  min-height: 66px;
  font-size: 17px;
  line-height: 1.5;
}

.na-btn {
  margin-top: 10px;
  height: 44px;
  border-radius: 8px;
  background: var(--c-na-bg);
  display: flex;
  align-items: center;
  justify-content: center;
}
.na-btn text {
  font-size: 15px;
  color: var(--c-na);
}
.na-btn.on {
  background: #dfe3e8;
  border: 1.5px solid #b7bfc8;
}
.na-btn.on text {
  color: #4c545d;
  font-weight: 600;
}
.ph {
  color: var(--c-text-3);
  font-size: 16px;
}
</style>
