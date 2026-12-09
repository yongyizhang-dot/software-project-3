<template>
  <view class="page">
    <view class="card">
      <view class="card-title">本机数据</view>
      <view class="stat-row">
        <view class="stat">
          <text class="stat-num">{{ counts.subjects }}</text>
          <text class="t-xs">受试者</text>
        </view>
        <view class="stat">
          <text class="stat-num">{{ counts.responses }}</text>
          <text class="t-xs">答卷</text>
        </view>
        <view class="stat">
          <text class="stat-num">{{ counts.scores }}</text>
          <text class="t-xs">计分结果</text>
        </view>
      </view>
      <view class="divider"></view>
      <view class="field">
        <text class="k">上次导出</text>
        <text class="v t-sm">{{ meta.last_export_at ? fmtTime(meta.last_export_at) : '从未导出' }}</text>
      </view>
      <view class="field">
        <text class="k">上次导入</text>
        <text class="v t-sm">{{ meta.last_import_at ? fmtTime(meta.last_import_at) : '从未导入' }}</text>
      </view>
    </view>

    <!-- 导出 -->
    <view class="card">
      <view class="card-title">导出</view>
      <view class="desc">
        导出为一个 JSON 文件，包含受试者、答卷与计分结果。文件名带日期，可直接发给汇总人合并。
      </view>
      <button class="btn primary block mt" @click="doExport">导出全部数据</button>
      <view v-if="lastFile" class="file-info">
        <text class="t-xs">已生成：</text>
        <text class="t-xs t-mono file-name">{{ lastFile.name }}</text>
        <text class="t-xs">{{ lastFile.sizeText }}</text>
      </view>
    </view>

    <!-- 导入 -->
    <view class="card">
      <view class="card-title">导入合并</view>
      <view class="desc">
        选择别人发来的导出文件。同一条记录按 uuid 判重：本地没有就新增，本地有但内容不同会列成冲突，不会静默覆盖。
      </view>
      <button class="btn ghost block mt" @click="pickFile">选择文件导入</button>
      <view v-if="importResult" class="import-result">
        <view class="row between">
          <text class="t-sm">新增受试者</text>
          <text class="t-md">{{ importResult.subjects }}</text>
        </view>
        <view class="row between">
          <text class="t-sm">新增答卷</text>
          <text class="t-md">{{ importResult.responses }}</text>
        </view>
        <view class="row between">
          <text class="t-sm">新增计分</text>
          <text class="t-md">{{ importResult.scores }}</text>
        </view>
        <view v-if="importResult.conflicts.length" class="conflict">
          <view class="t-sm conflict-title">发现 {{ importResult.conflicts.length }} 条冲突，已跳过（保留本地版本）</view>
          <view v-for="(c, i) in importResult.conflicts" :key="i" class="conflict-row t-xs">
            {{ c.kind === 'subject' ? '受试者' : '答卷' }} · {{ c.form_id || c.name || c.uuid }}
          </view>
        </view>
      </view>
    </view>

    <!-- 危险操作 -->
    <view class="card">
      <view class="card-title">清空本机数据</view>
      <view class="desc">演示用。清空后本机的受试者、答卷、计分全部删除，不可恢复。</view>
      <button class="btn danger block mt" @click="doClear">清空并重新写入演示数据</button>
    </view>

    <view class="note">
      一期是单机版：数据只在本设备，多医院之间靠这个页面导出文件后人工合并，没有服务器。
    </view>
  </view>
</template>

<script>
import { exportBundle, mergeBundle, getMeta, setMeta, clearAll, ensureSeeded, listSubjects, listResponses, listScores, nowISO } from '../../store/db.js'

export default {
  data() {
    return {
      counts: { subjects: 0, responses: 0, scores: 0 },
      meta: { last_export_at: null, last_import_at: null },
      lastFile: null,
      importResult: null
    }
  },
  onShow() {
    this.refresh()
  },
  methods: {
    refresh() {
      this.counts = {
        subjects: listSubjects().length,
        responses: listResponses().length,
        scores: listScores().length
      }
      this.meta = getMeta()
    },
    fmtTime(iso) {
      return (iso || '').slice(0, 16).replace('T', ' ')
    },
    bundleFileName() {
      const d = new Date()
      const p = (n) => String(n).padStart(2, '0')
      const stamp = d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + '_' + p(d.getHours()) + p(d.getMinutes())
      return 'AD量表_导出_' + stamp + '.json'
    },
    doExport() {
      const bundle = exportBundle()
      const text = JSON.stringify(bundle, null, 2)
      const name = this.bundleFileName()

      // H5：直接触发浏览器下载
      if (typeof document !== 'undefined' && typeof Blob !== 'undefined') {
        const blob = new Blob([text], { type: 'application/json' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = name
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        setTimeout(() => URL.revokeObjectURL(url), 2000)
        this.lastFile = { name, sizeText: (blob.size / 1024).toFixed(1) + ' KB' }
        setMeta({ last_export_at: nowISO() })
        this.refresh()
        uni.showToast({ title: '已导出', icon: 'none' })
        return
      }

      // App 端：暂用剪贴板兜底，正式版改成 plus.io 写文件
      uni.setClipboardData({
        data: text,
        success: () => {
          this.lastFile = { name, sizeText: '已复制到剪贴板' }
          setMeta({ last_export_at: nowISO() })
          this.refresh()
        }
      })
    },
    pickFile() {
      // H5：动态插一个 input[type=file]
      if (typeof document !== 'undefined') {
        const input = document.createElement('input')
        input.type = 'file'
        input.accept = '.json,application/json'
        input.onchange = () => {
          const file = input.files && input.files[0]
          if (!file) return
          const reader = new FileReader()
          reader.onload = () => this.handleImportText(String(reader.result || ''), file.name)
          reader.readAsText(file, 'utf-8')
        }
        input.click()
        return
      }
      uni.showModal({
        title: 'App 端暂未接入文件选择',
        content: '当前原型在浏览器（H5）里演示导入；App 端需要用 plus.io 打开系统文件选择器，下一版补上。',
        showCancel: false
      })
    },
    handleImportText(text, fileName) {
      let bundle = null
      try {
        bundle = JSON.parse(text)
      } catch (e) {
        uni.showModal({
          title: '文件无法解析',
          content: '不是合法的 JSON 文件，整个文件已拒绝导入。',
          showCancel: false
        })
        return
      }
      try {
        const stat = mergeBundle(bundle)
        this.importResult = stat
        this.refresh()
        uni.showModal({
          title: '导入完成',
          content:
            '来自 ' + fileName + '\n新增受试者 ' + stat.subjects + ' 条、答卷 ' + stat.responses + ' 份、计分 ' + stat.scores + ' 条' +
            (stat.conflicts.length ? '\n冲突 ' + stat.conflicts.length + ' 条已跳过。' : ''),
          showCancel: false
        })
      } catch (e) {
        uni.showModal({ title: '导入被拒绝', content: e.message || '文件格式不符合约定', showCancel: false })
      }
    },
    doClear() {
      uni.showModal({
        title: '确认清空',
        content: '本机所有受试者与答卷会被删除，只保留三条演示数据。',
        confirmColor: '#B23A2E',
        success: (res) => {
          if (!res.confirm) return
          clearAll()
          ensureSeeded()
          this.importResult = null
          this.lastFile = null
          this.refresh()
          uni.showToast({ title: '已重置', icon: 'none' })
        }
      })
    }
  }
}
</script>

<style scoped>
.stat-row {
  display: flex;
  gap: 10px;
}
.stat {
  flex: 1;
  background: #f7f8fa;
  border-radius: 10px;
  padding: 12px 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}
.stat-num {
  font-size: 24px;
  font-weight: 700;
  color: var(--c-text);
}
.desc {
  font-size: 14px;
  line-height: 1.7;
  color: var(--c-text-2);
}
.mt {
  margin-top: 12px;
}
.btn.danger {
  border-color: var(--c-danger);
  color: var(--c-danger);
  background: var(--c-danger-bg);
}
.file-info {
  margin-top: 10px;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  align-items: center;
}
.file-name {
  color: var(--c-primary);
  max-width: 100%;
}
.import-result {
  margin-top: 12px;
  border-top: 1px solid var(--c-line-2);
  padding-top: 10px;
}
.import-result .row {
  padding: 6px 0;
}
.conflict {
  margin-top: 8px;
  background: var(--c-warn-bg);
  border-radius: 8px;
  padding: 10px;
}
.conflict-title {
  color: var(--c-warn);
}
.conflict-row {
  margin-top: 4px;
}
.note {
  padding: 4px 18px 20px;
  font-size: 13px;
  line-height: 1.7;
  color: var(--c-text-3);
}
</style>
