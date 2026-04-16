<template>
  <div
    :class="['hospital-card', { selected: isSelected }]"
    @click="$emit('select', hospital)"
  >
    <!-- ヘッダー: 名前 + ステータス -->
    <div class="card-header">
      <h3 class="card-name">{{ hospital.name }}</h3>
      <span :class="['status-badge', isOpenNow ? 'open' : 'closed']">
        {{ isOpenNow ? '診療中' : '時間外' }}
      </span>
    </div>

    <!-- 診療科タグ -->
    <div class="card-departments">
      <span v-for="dept in hospital.departments" :key="dept" class="dept-tag">
        {{ dept }}
      </span>
    </div>

    <!-- 曜日スケジュール -->
    <div class="schedule-row">
      <div
        v-for="(day, i) in dayLabels"
        :key="i"
        :class="['schedule-day', scheduleClass(i)]"
        :title="scheduleTooltip(i)"
      >
        <span class="day-label">{{ day }}</span>
        <div class="day-blocks">
          <span :class="['block', 'am', amClass(i)]"></span>
          <span :class="['block', 'pm', pmClass(i)]"></span>
        </div>
      </div>
      <div class="schedule-legend">
        <span class="legend-item"><span class="legend-box full"></span>診療</span>
        <span class="legend-item"><span class="legend-box half"></span>午前のみ</span>
        <span class="legend-item"><span class="legend-box off"></span>休診</span>
      </div>
    </div>

    <!-- 診療時間テキスト -->
    <div class="hours-text">
      <span>午前 {{ hospital.amHours }}</span>
      <span class="hours-sep">/</span>
      <span>午後 {{ hospital.pmHours }}</span>
    </div>
    <div v-if="hospital.note" class="card-note">{{ hospital.note }}</div>

    <!-- 情報行 -->
    <div class="card-info">
      <div v-if="hospital.distance != null" class="info-row distance-row">
        <svg class="info-svg" viewBox="0 0 16 16" fill="none"><path d="M8 1L14 5.5V14.5H2V5.5L8 1Z" stroke="currentColor" stroke-width="1.5"/><circle cx="8" cy="8" r="2" fill="currentColor"/></svg>
        <span class="info-text distance-text">{{ formatDistance(hospital.distance) }}</span>
      </div>
      <div class="info-row address-row">
        <svg class="info-svg" viewBox="0 0 16 16" fill="none"><path d="M8 1C5.24 1 3 3.24 3 6c0 3.75 5 9 5 9s5-5.25 5-9c0-2.76-2.24-5-5-5zm0 7a2 2 0 110-4 2 2 0 010 4z" fill="currentColor"/></svg>
        <span class="info-text">{{ hospital.address }}</span>
        <button class="copy-btn" @click.stop="copyAddress" :title="copied ? 'コピーしました' : '住所をコピー'">
          <svg v-if="!copied" viewBox="0 0 16 16" fill="none" class="copy-icon"><rect x="5" y="5" width="9" height="9" rx="1.5" stroke="currentColor" stroke-width="1.3"/><path d="M3 11V3a1.5 1.5 0 011.5-1.5H11" stroke="currentColor" stroke-width="1.3"/></svg>
          <svg v-else viewBox="0 0 16 16" fill="none" class="copy-icon check"><path d="M4 8.5L7 11.5L12 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </button>
      </div>
    </div>

    <!-- 電話ボタン -->
    <a :href="'tel:' + hospital.phone" class="call-btn" @click.stop>
      <svg viewBox="0 0 16 16" fill="none" class="call-icon"><path d="M6.6 9.4c1 1 2.1 1.8 3.2 2.3l1.1-1.1a.5.5 0 01.6-.1c.7.2 1.4.4 2.1.4a.5.5 0 01.5.5V14a.5.5 0 01-.5.5C7 14.5 1.5 9 1.5 2.5A.5.5 0 012 2h2.6a.5.5 0 01.5.5c0 .7.1 1.4.3 2.1a.5.5 0 01-.1.6L4.2 6.3c.5 1.1 1.3 2.1 2.4 3.1z" fill="currentColor"/></svg>
      {{ hospital.phone }}
    </a>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { DAY_LABELS } from '../data/hospitals.js'

const props = defineProps({
  hospital: { type: Object, required: true },
  isSelected: { type: Boolean, default: false }
})

defineEmits(['select'])

const dayLabels = DAY_LABELS
const copied = ref(false)

function formatDistance(km) {
  if (km < 1) return `${Math.round(km * 1000)}m`
  return `${km.toFixed(1)}km`
}

async function copyAddress() {
  try {
    await navigator.clipboard.writeText(props.hospital.address)
    copied.value = true
    setTimeout(() => { copied.value = false }, 1500)
  } catch {}
}

function getTodayType() {
  const day = new Date().getDay()
  if (day === 0) return 'sunday'
  if (day === 6) return 'saturday'
  return 'weekday'
}

// 旧フォーマット互換: schedule がない場合は hours から判定
function getDaySchedule(dayIndex) {
  if (props.hospital.schedule) {
    return props.hospital.schedule[dayIndex]
  }
  return null
}

function scheduleClass(dayIndex) {
  const s = getDaySchedule(dayIndex)
  if (!s) return 'off'
  if (s.am && s.pm) return 'full'
  return 'half'
}

function amClass(dayIndex) {
  const s = getDaySchedule(dayIndex)
  if (!s || !s.am) return 'off'
  return 'on'
}

function pmClass(dayIndex) {
  const s = getDaySchedule(dayIndex)
  if (!s || !s.pm) return 'off'
  return 'on'
}

function scheduleTooltip(dayIndex) {
  const s = getDaySchedule(dayIndex)
  const label = dayLabels[dayIndex]
  if (!s) return `${label}: 休診`
  if (s.am && s.pm) return `${label}: 午前・午後 診療`
  if (s.am) return `${label}: 午前のみ`
  if (s.pm) return `${label}: 午後のみ`
  return `${label}: 休診`
}

const isOpenNow = computed(() => {
  if (!props.hospital.schedule) return false
  // JS: 0=日, 1=月, ..., 6=土 → schedule: 0=月, ..., 6=日
  const jsDay = new Date().getDay()
  const schedIdx = jsDay === 0 ? 6 : jsDay - 1
  const s = props.hospital.schedule[schedIdx]
  if (!s) return false

  const now = new Date()
  const mins = now.getHours() * 60 + now.getMinutes()

  // amHours / pmHours をパース
  if (s.am && props.hospital.amHours) {
    const [start, end] = props.hospital.amHours.split(' - ')
    const [sh, sm] = start.split(':').map(Number)
    const [eh, em] = end.split(':').map(Number)
    if (mins >= sh * 60 + sm && mins < eh * 60 + em) return true
  }
  if (s.pm && props.hospital.pmHours) {
    const [start, end] = props.hospital.pmHours.split(' - ')
    const [sh, sm] = start.split(':').map(Number)
    const [eh, em] = end.split(':').map(Number)
    if (mins >= sh * 60 + sm && mins < eh * 60 + em) return true
  }
  return false
})
</script>

<style scoped>
.hospital-card {
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 14px;
  padding: 16px;
  cursor: pointer;
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
}

.hospital-card:hover {
  border-color: #c7d2fe;
  box-shadow: 0 4px 20px rgba(99, 102, 241, 0.08);
  transform: translateY(-1px);
}

.hospital-card.selected {
  border-color: #6366f1;
  box-shadow: 0 4px 24px rgba(99, 102, 241, 0.15);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 8px;
  margin-bottom: 8px;
}

.card-name {
  font-size: 14.5px;
  font-weight: 700;
  color: #111827;
  margin: 0;
  line-height: 1.35;
  letter-spacing: -0.01em;
}

.status-badge {
  flex-shrink: 0;
  font-size: 10.5px;
  font-weight: 700;
  padding: 3px 8px;
  border-radius: 100px;
  white-space: nowrap;
  letter-spacing: 0.02em;
}

.status-badge.open {
  background: #ecfdf5;
  color: #059669;
}

.status-badge.closed {
  background: #f3f4f6;
  color: #9ca3af;
}

/* 診療科タグ */
.card-departments {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-bottom: 12px;
}

.dept-tag {
  font-size: 10.5px;
  padding: 2px 9px;
  background: #eef2ff;
  color: #6366f1;
  border-radius: 100px;
  font-weight: 600;
}

/* 曜日スケジュール */
.schedule-row {
  display: flex;
  align-items: flex-start;
  gap: 3px;
  margin-bottom: 8px;
  padding: 8px 10px;
  background: #f9fafb;
  border-radius: 10px;
}

.schedule-day {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  flex: 1;
}

.day-label {
  font-size: 10px;
  font-weight: 700;
  color: #6b7280;
}

.schedule-day:nth-child(6) .day-label { color: #3b82f6; }
.schedule-day:nth-child(7) .day-label { color: #ef4444; }

.day-blocks {
  display: flex;
  flex-direction: column;
  gap: 1.5px;
}

.block {
  width: 18px;
  height: 6px;
  border-radius: 2px;
  background: #e5e7eb;
  transition: background 0.2s;
}

.block.on {
  background: #6366f1;
}

.block.am.on {
  background: #6366f1;
}

.block.pm.on {
  background: #818cf8;
}

.schedule-legend {
  display: flex;
  flex-direction: column;
  gap: 2px;
  margin-left: 6px;
  flex-shrink: 0;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 3px;
  font-size: 8.5px;
  color: #9ca3af;
  white-space: nowrap;
}

.legend-box {
  width: 8px;
  height: 5px;
  border-radius: 1px;
}

.legend-box.full { background: #6366f1; }
.legend-box.half { background: #818cf8; }
.legend-box.off { background: #e5e7eb; }

/* 診療時間テキスト */
.hours-text {
  font-size: 11px;
  color: #6b7280;
  margin-bottom: 4px;
  display: flex;
  align-items: center;
  gap: 4px;
}

.hours-sep { color: #d1d5db; }

.card-note {
  font-size: 10.5px;
  color: #f59e0b;
  font-weight: 600;
  margin-bottom: 4px;
}

/* 情報行 */
.card-info {
  display: flex;
  flex-direction: column;
  gap: 5px;
  margin: 8px 0 12px;
}

.info-row {
  display: flex;
  align-items: center;
  gap: 6px;
}

.info-svg {
  width: 14px;
  height: 14px;
  color: #9ca3af;
  flex-shrink: 0;
}

.info-text {
  font-size: 12px;
  color: #6b7280;
  line-height: 1.3;
}

.distance-text {
  color: #6366f1;
  font-weight: 700;
  font-size: 13px;
}

.distance-row .info-svg { color: #6366f1; }

/* 住所コピーボタン */
.address-row {
  position: relative;
}

.copy-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border: none;
  background: #f3f4f6;
  border-radius: 6px;
  cursor: pointer;
  flex-shrink: 0;
  margin-left: auto;
  transition: all 0.15s;
}

.copy-btn:hover {
  background: #e5e7eb;
}

.copy-icon {
  width: 13px;
  height: 13px;
  color: #6b7280;
}

.copy-icon.check {
  color: #10b981;
}

/* 電話ボタン */
.call-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  width: 100%;
  padding: 9px;
  background: linear-gradient(135deg, #6366f1, #4f46e5);
  color: white;
  border-radius: 10px;
  font-size: 13px;
  font-weight: 600;
  text-decoration: none;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  letter-spacing: 0.01em;
}

.call-btn:hover {
  box-shadow: 0 4px 16px rgba(99, 102, 241, 0.35);
  transform: translateY(-1px);
}

.call-icon {
  width: 14px;
  height: 14px;
}
</style>
