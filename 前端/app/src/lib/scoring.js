// 计分门面：把「算法/」提供的纯 ESM 引擎包装成页面可直接调用的服务。
// 引擎代码原样拷贝在 ./scoring/（src/*.js + integration/schemas.js），不改一行，
// 这样算法组后续更新引擎时，只要重新拷贝这几个文件即可，不需要改页面代码。

import { scoreResponse, scoreCase, validateSchema, resolveEducation, newId } from './scoring/index.js'
import { SCHEMAS } from './scoring/schemas.js'

// 一期六张量表的展示顺序与分组（《算法/docs/01-一期量表清单》）
export const FORM_ORDER = ['scd_q9', 'psqi', 'faq', 'mmse', 'moca_b', 'cdr_rating']

// CDR 是三卷合并计分：医生评分卷出分，另两卷是访谈记录（mode=none，不计分）
export const CDR_BUNDLE = {
  rating: 'cdr_rating',
  informant: 'cdr_informant',
  patient: 'cdr_patient'
}

export const RESPONDENT_LABEL = {
  self: '患者自评',
  informant: '知情者评定',
  clinician: '医生施测',
  dual: '双人评定'
}

export const RESPONDENT_TIP = {
  self: '请把设备交给受试者本人操作，施测者在旁指导',
  informant: '请受试者回避，由知情者（家属/照护者）作答',
  clinician: '由医生或受过训练的评估员施测并记录',
  dual: '知情者卷与患者卷分开进行，最后由医生评定'
}

// 一期要展示的全部量表（CDR 内部三卷合成一张卡）
export function listForms() {
  const out = []
  FORM_ORDER.forEach((formId) => {
    const s = SCHEMAS[formId]
    if (!s) return
    out.push({
      form_id: s.form_id,
      name: s.name,
      version: s.version,
      respondent_type: s.respondent_type,
      item_count: s.items.length,
      has_na: s.items.some((i) => i.allow_na),
      has_timer: s.items.some((i) => i.timer_seconds),
      scored: (s.scoring && s.scoring.mode) !== 'none'
    })
  })
  return out
}

export function getSchema(formId) {
  const s = SCHEMAS[formId]
  if (!s) throw new Error('未注册的量表配置：' + formId)
  return s
}

// CDR 需要按「医生评分卷 → 知情者卷 → 受试者卷」三步走
export function cdrSteps() {
  return [CDR_BUNDLE.patient, CDR_BUNDLE.informant, CDR_BUNDLE.rating]
}

// 启动期配置自检（对应接口约定里的 E3）：返回所有不通过的项
export function selfCheck() {
  return Object.keys(SCHEMAS).map((id) => ({
    form_id: id,
    errors: validateSchema(SCHEMAS[id])
  }))
}

export function education(subject) {
  return resolveEducation(subject || {})
}

// 单卷计分。subject 需要 edu_years / edu_level（MMSE 按年限、MoCA-B 按程度分档）
export function score(formId, answersArray, subject) {
  const schema = getSchema(formId)
  const response = { form_id: formId, answers: answersArray, response_uuid: newId() }
  return scoreResponse(response, schema, subject || {})
}

// 多卷计分：CDR 专用，responses 传 [{form_id, answers, response_uuid, updated_at}]
export function scoreMulti(formId, responsesArray, subject) {
  const schema = getSchema(formId)
  return scoreCase(responsesArray, schema, subject || {})
}

// 把 answers 数组转成 { item_id: answer } 便于页面取值
export function toAnswerMap(answersArray) {
  const map = {}
  ;(answersArray || []).forEach((a) => {
    if (a && a.item_id) map[a.item_id] = a
  })
  return map
}

// 已答 / 不适用 / 未答 三值统计
export function progressOf(schema, answerMap) {
  let answered = 0
  let na = 0
  let requiredMissing = 0
  schema.items.forEach((item) => {
    const a = answerMap[item.item_id]
    const state = a && a.state ? a.state : 'unanswered'
    if (state === 'answered') answered++
    else if (state === 'na') na++
    else if (item.required) requiredMissing++
  })
  const total = schema.items.length
  return {
    total,
    answered,
    na,
    unanswered: total - answered - na,
    requiredMissing,
    percent: total ? Math.round(((answered + na) / total) * 100) : 0
  }
}

export function metricsText(scoreObj) {
  if (!scoreObj || !scoreObj.metrics) return '—'
  const primary = scoreObj.metrics.find((m) => m.primary) || scoreObj.metrics[0]
  if (!primary || primary.value === null) return '无法计算'
  const v = Number.isInteger(primary.value) ? primary.value : Number(primary.value.toFixed(1))
  return v + (primary.unit || '')
}

export { scoreResponse, scoreCase, resolveEducation, newId, SCHEMAS }
