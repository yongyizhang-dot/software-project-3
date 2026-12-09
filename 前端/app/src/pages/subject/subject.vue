<template>
  <view class="page" v-if="subject">
    <!-- 基本信息：教育年限是 MMSE / MoCA-B 分档的关键入参，必须能改 -->
    <view class="card">
      <view class="row between">
        <text class="card-title">基本信息</text>
        <text class="t-xs t-mono">{{ subject.global_id }}</text>
      </view>

      <view class="field">
        <text class="k">姓名</text>
        <input class="v" v-model="subject.name" @blur="persist" />
      </view>
      <view class="field">
        <text class="k">性别</text>
        <view class="v">
          <view class="seg">
            <view
              v-for="g in ['男', '女']"
              :key="g"
              class="seg-item"
              :class="{ on: subject.gender === g }"
              @click="setGender(g)"
            >{{ g }}</view>
          </view>
        </view>
      </view>
      <view class="field">
        <text class="k">年龄</text>
        <input class="v" type="number" v-model="subject.age" @blur="persist" placeholder="岁" />
      </view>
      <view class="field">
        <text class="k">教育年限</text>
        <input class="v" type="number" v-model="subject.edu_years" @blur="persist" placeholder="年（文盲填 0）" />
      </view>
      <view class="field col">
        <text class="k">教育程度</text>
        <view class="seg wrap">
          <view
            v-for="lv in levels"
            :key="lv"
            class="seg-item"
            :class="{ on: subject.edu_level === lv }"
            @click="setLevel(lv)"
          >{{ lv }}</view>
        </view>
      </view>
      <view class="field">
        <text class="k">备注</text>
        <input class="v" v-model="subject.note" @blur="persist" placeholder="选填" />
      </view>

      <view class="edu-tip">
        教育信息用于 MMSE（按年限分档）与 MoCA-B（按程度分档）的参考分级，填错会导致判读错误。
      </view>
    </view>

    <view class="card">
      <view class="row between">
        <text class="card-title">答卷记录</text>
        <text class="t-xs">{{ responses.length }} 份</text>
      </view>

      <view v-if="!responses.length" class="empty">
        还没有答卷，点下面的「选择量表」开始
      </view>

      <view
        v-for="r in responses"
        :key="r.response_uuid"
        class="resp"
        @click="openResult(r.response_uuid)"
      >
        <view class="row between">
          <text class="resp-name">{{ formName(r.form_id) }}</text>
          <text class="t-xs">{{ (r.updated_at || '').slice(0, 16).replace('T', ' ') }}</text>
        </view>
        <view class="row between resp-foot">
          <text class="t-sm">{{ respondentText(r.form_id) }}</text>
          <text class="resp-score">{{ scoreText(r) }}</text>
        </view>
      </view>
    </view>

    <view class="bottom-bar">
      <button class="btn ghost small" @click="removeSubject">删除受试者</button>
      <button class="btn primary grow" @click="goSelect">＋ 选择量表</button>
    </view>
  </view>
</template>

<script>
import { getSubject, saveSubject, removeSubject, listResponses, getScoreByResponse } from '../../store/db.js'
import { getSchema, RESPONDENT_LABEL, metricsText, score } from '../../lib/scoring.js'

export default {
  data() {
    return {
      uuidVal: '',
      subject: null,
      responses: [],
      levels: ['文盲', '小学', '中学', '大学']
    }
  },
  onLoad(query) {
    this.uuidVal = query.uuid
  },
  onShow() {
    this.reload()
  },
  methods: {
    reload() {
      this.subject = getSubject(this.uuidVal)
      if (!this.subject) {
        uni.showToast({ title: '受试者不存在', icon: 'none' })
        return
      }
      uni.setNavigationBarTitle({ title: this.subject.name })
      this.responses = listResponses(this.uuidVal).sort((a, b) => (a.updated_at < b.updated_at ? 1 : -1))
    },
    persist() {
      const s = { ...this.subject }
      s.age = this.numOrNull(s.age)
      s.edu_years = this.numOrNull(s.edu_years)
      // 教育程度留空时按年限自动推断（与算法组 education.js 的约定一致）
      if (!s.edu_level && s.edu_years !== null) {
        if (s.edu_years <= 0) s.edu_level = '文盲'
        else if (s.edu_years <= 6) s.edu_level = '小学'
        else if (s.edu_years <= 12) s.edu_level = '中学'
        else s.edu_level = '大学'
      }
      this.subject = saveSubject(s)
    },
    numOrNull(v) {
      if (v === '' || v === null || v === undefined) return null
      const n = Number(v)
      return Number.isFinite(n) ? n : null
    },
    setGender(g) {
      this.subject.gender = g
      this.persist()
    },
    setLevel(lv) {
      this.subject.edu_level = lv
      this.persist()
    },
    formName(formId) {
      try {
        return getSchema(formId).name
      } catch (e) {
        return formId
      }
    },
    respondentText(formId) {
      try {
        return RESPONDENT_LABEL[getSchema(formId).respondent_type] || ''
      } catch (e) {
        return ''
      }
    },
    // 列表里显示分数：优先后端/本地已存的 score，没有再即时算一遍（演示期不落库也能看）
    scoreText(r) {
      const saved = getScoreByResponse(r.response_uuid)
      if (saved && saved.metrics) return metricsText(saved)
      try {
        const schema = getSchema(r.form_id)
        if (schema.scoring.mode === 'none') return '访谈记录'
        const s = score(r.form_id, r.answers || [], this.subject)
        return metricsText(s)
      } catch (e) {
        return '—'
      }
    },
    openResult(id) {
      uni.navigateTo({ url: '/pages/result/result?response=' + id })
    },
    goSelect() {
      this.persist()
      uni.navigateTo({ url: '/pages/select/select?subject=' + this.uuidVal })
    },
    removeSubject() {
      uni.showModal({
        title: '删除受试者',
        content: '删除后该受试者的答卷仍会保留（可追溯），确认删除？',
        confirmColor: '#B23A2E',
        success: (res) => {
          if (!res.confirm) return
          removeSubject(this.uuidVal)
          uni.navigateBack()
        }
      })
    }
  }
}
</script>

<style scoped>
.seg {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}
/* 教育程度四档排一行，避免 3+1 折行 */
.seg.wrap {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
}
.seg.wrap .seg-item {
  min-width: 0;
  padding: 0 4px;
}
.seg-item {
  min-width: 62px;
  height: 40px;
  line-height: 38px;
  text-align: center;
  border: 1px solid var(--c-line);
  border-radius: 8px;
  font-size: 16px;
  color: var(--c-text-2);
  padding: 0 10px;
}
.seg-item.on {
  border-color: var(--c-primary);
  background: var(--c-primary-weak);
  color: var(--c-primary);
  font-weight: 600;
}
.edu-tip {
  margin-top: 12px;
  font-size: 13px;
  line-height: 1.6;
  color: var(--c-warn);
  background: var(--c-warn-bg);
  padding: 8px 10px;
  border-radius: 8px;
}
.resp {
  padding: 12px 0;
  border-bottom: 1px solid var(--c-line-2);
}
.resp:last-child {
  border-bottom: none;
}
.resp-name {
  font-size: 17px;
  font-weight: 500;
  color: var(--c-text);
}
.resp-foot {
  margin-top: 6px;
}
.resp-score {
  font-size: 17px;
  font-weight: 600;
  color: var(--c-primary);
}
</style>
