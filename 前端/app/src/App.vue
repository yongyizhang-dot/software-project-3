<script>
import { ensureSeeded, seedSampleResponses, saveScore } from './store/db.js'
import { score } from './lib/scoring.js'

export default {
  onLaunch() {
    // 首次启动写入三条演示受试者与两份演示答卷，避免打开全是空页面
    ensureSeeded()
    seedSampleResponses((rec, subject) => {
      try {
        const res = score(rec.form_id, rec.answers, subject)
        saveScore({ ...res, subject_uuid: subject.uuid, response_uuid: rec.response_uuid })
      } catch (e) {
        // 演示数据算不出来也不影响启动
      }
    })
  }
}
</script>

<style>
page {
  background-color: #f2f4f7;
}
</style>
