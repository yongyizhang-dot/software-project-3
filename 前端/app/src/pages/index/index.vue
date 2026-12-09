<template>
  <view class="page">
    <!-- 顶栏：标题 + 两个全局操作（跨受试者的操作只能放在全局范围页面上） -->
    <view class="topbar">
      <view class="tb-title">受试者</view>
      <view class="tb-actions">
        <view class="tb-btn" @click="goStats">查询与统计</view>
        <view class="tb-btn" @click="goTransfer">导入导出</view>
      </view>
    </view>

    <view class="searchbar">
      <input
        class="search-input"
        v-model="keyword"
        placeholder="搜索姓名 / 编号"
        placeholder-class="ph"
        confirm-type="search"
      />
      <text class="search-count">{{ filtered.length }} 人</text>
    </view>

    <view v-if="!filtered.length" class="empty">
      没有找到受试者，点右下角＋新建
    </view>

    <view
      v-for="s in filtered"
      :key="s.uuid"
      class="subj"
      @click="openSubject(s.uuid)"
    >
      <view class="subj-head">
        <text class="subj-name">{{ s.name }}</text>
        <text class="tag gray">{{ s.gender }}</text>
        <text class="t-sm">{{ s.age }} 岁</text>
      </view>
      <view class="subj-foot">
        <text class="t-xs t-mono">{{ s.global_id }}</text>
        <text class="t-xs edu">{{ eduText(s) }}</text>
      </view>
      <view class="subj-foot">
        <text class="t-xs">最近：{{ lastVisit(s.uuid) }}</text>
        <text class="t-xs done">{{ doneText(s.uuid) }}</text>
      </view>
    </view>

    <!-- 右下角浮动新建 -->
    <view class="fab" @click="createSubject">＋</view>
  </view>
</template>

<script>
import { listSubjects, listResponses, listScores, saveSubject, nextGlobalId, uuid } from '../../store/db.js'
import { CDR_BUNDLE } from '../../lib/scoring.js'

const CDR_FAMILY = [CDR_BUNDLE.patient, CDR_BUNDLE.informant, CDR_BUNDLE.rating]

export default {
  data() {
    return { keyword: '', subjects: [], responses: [], scores: [] }
  },
  computed: {
    filtered() {
      const k = this.keyword.trim()
      if (!k) return this.subjects
      return this.subjects.filter((s) => s.name.indexOf(k) >= 0 || (s.global_id || '').indexOf(k) >= 0)
    }
  },
  onShow() {
    this.reload()
  },
  methods: {
    reload() {
      this.subjects = listSubjects().sort((a, b) => (a.created_at < b.created_at ? 1 : -1))
      this.responses = listResponses()
      this.scores = listScores()
    },
    eduText(s) {
      if (!s.edu_years && s.edu_years !== 0) return '教育 未填'
      return '教育 ' + s.edu_years + ' 年' + (s.edu_level ? '（' + s.edu_level + '）' : '')
    },
    lastVisit(subjectUuid) {
      const list = this.responses.filter((r) => r.subject_uuid === subjectUuid)
      if (!list.length) return '暂无'
      const latest = list.sort((a, b) => (a.updated_at < b.updated_at ? 1 : -1))[0]
      return (latest.updated_at || '').slice(0, 10)
    },
    doneText(subjectUuid) {
      // CDR 三卷算一份评定，不按答卷条数重复计
      const set = new Set()
      this.responses
        .filter((r) => r.subject_uuid === subjectUuid)
        .forEach((r) => set.add(CDR_FAMILY.indexOf(r.form_id) >= 0 ? 'cdr_rating' : r.form_id))
      const n = set.size
      return n ? '已完成 ' + n + ' 份' : '未开始'
    },
    openSubject(id) {
      uni.navigateTo({ url: '/pages/subject/subject?uuid=' + id })
    },
    createSubject() {
      uni.showModal({
        title: '新建受试者',
        editable: true,
        placeholderText: '请输入姓名',
        success: (res) => {
          if (!res.confirm) return
          const name = (res.content || '').trim()
          if (!name) {
            uni.showToast({ title: '姓名不能为空', icon: 'none' })
            return
          }
          const record = saveSubject({
            uuid: uuid(),
            global_id: nextGlobalId('AD'),
            name,
            gender: '男',
            age: null,
            edu_years: null,
            edu_level: '',
            note: ''
          })
          uni.navigateTo({ url: '/pages/subject/subject?uuid=' + record.uuid })
        }
      })
    },
    goStats() {
      uni.navigateTo({ url: '/pages/stats/stats' })
    },
    goTransfer() {
      uni.navigateTo({ url: '/pages/transfer/transfer' })
    }
  }
}
</script>

<style scoped>
.topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 12px 14px 8px;
  background: #fff;
  border-bottom: 1px solid var(--c-line);
}
.tb-title {
  font-size: 22px;
  font-weight: 700;
  color: var(--c-text);
  flex-shrink: 0;
}
.tb-actions {
  display: flex;
  gap: 6px;
  flex-shrink: 0;
}
.tb-btn {
  height: 34px;
  line-height: 32px;
  padding: 0 9px;
  border: 1px solid var(--c-line);
  border-radius: 8px;
  font-size: 13px;
  color: var(--c-primary);
  background: #fff;
  white-space: nowrap;
}

.searchbar {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 14px;
}
.search-input {
  flex: 1;
  height: 44px;
  background: #fff;
  border: 1px solid var(--c-line);
  border-radius: 10px;
  padding: 0 14px;
  font-size: 17px;
}
.ph {
  color: var(--c-text-3);
}
.search-count {
  font-size: 14px;
  color: var(--c-text-3);
  width: 56px;
  text-align: right;
}

.subj {
  background: #fff;
  border-radius: 12px;
  margin: 0 14px 10px;
  padding: 14px 16px;
  border: 1px solid var(--c-line);
}
.subj:active {
  background: #fafbfc;
}
.subj-head {
  display: flex;
  align-items: center;
  gap: 8px;
}
.subj-name {
  font-size: 20px;
  font-weight: 600;
  color: var(--c-text);
  margin-right: 2px;
}
.edu {
  color: var(--c-text-2);
}
.subj-foot {
  display: flex;
  justify-content: space-between;
  margin-top: 6px;
}
.done {
  color: var(--c-ok);
}

.fab {
  position: fixed;
  right: 20px;
  bottom: 34px;
  width: 60px;
  height: 60px;
  border-radius: 30px;
  background: var(--c-primary);
  color: #fff;
  font-size: 32px;
  line-height: 56px;
  text-align: center;
  box-shadow: 0 6px 18px rgba(23, 96, 122, 0.35);
  z-index: 30;
}
</style>
