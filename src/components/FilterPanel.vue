<template>
  <div class="filter-panel">
    <!-- 折りたたみヘッダー -->
    <button class="filter-header" @click="expanded = !expanded">
      <span class="filter-header-left">
        <span class="filter-label">絞り込み</span>
        <span v-if="activeCount > 0" class="active-badge">{{ activeCount }}</span>
      </span>
      <svg :class="['chevron', { open: expanded }]" viewBox="0 0 16 16" fill="none">
        <path d="M4 6l4 4 4-4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    </button>

    <!-- 選択中のサマリー（折りたたみ時） -->
    <div v-if="!expanded && activeCount > 0" class="active-summary">
      <span v-for="dept in selectedDepartments" :key="dept" class="summary-tag" @click.stop="toggleDepartment(dept)">
        {{ dept }} &times;
      </span>
      <span v-if="openNow" class="summary-tag green" @click.stop="openNow = false; emitFilter()">
        今やっている &times;
      </span>
      <span v-if="sundayOpen" class="summary-tag green" @click.stop="sundayOpen = false; emitFilter()">
        日曜対応 &times;
      </span>
    </div>

    <!-- 展開時のフィルタ本体 -->
    <div v-if="expanded" class="filter-body">
      <!-- 診療科目 -->
      <div class="filter-section">
        <div class="section-label">診療科目</div>
        <div class="filter-chips">
          <button
            v-for="dept in majorDepartments"
            :key="dept"
            :class="['chip', { active: selectedDepartments.includes(dept) }]"
            @click="toggleDepartment(dept)"
          >
            {{ dept }}
          </button>
          <button
            v-if="!showMinor"
            class="chip chip-more"
            @click="showMinor = true"
          >
            + その他の科
          </button>
        </div>
        <div v-if="showMinor" class="filter-chips minor-chips">
          <button
            v-for="dept in minorDepartments"
            :key="dept"
            :class="['chip', { active: selectedDepartments.includes(dept) }]"
            @click="toggleDepartment(dept)"
          >
            {{ dept }}
          </button>
          <button class="chip chip-less" @click="showMinor = false">
            - 閉じる
          </button>
        </div>
      </div>

      <!-- トグル -->
      <div class="filter-section">
        <div class="toggle-group">
          <button
            :class="['toggle-btn', { active: openNow }]"
            @click="openNow = !openNow; emitFilter()"
          >
            <span class="toggle-dot"></span>
            今やっている
          </button>
          <button
            :class="['toggle-btn', { active: sundayOpen }]"
            @click="sundayOpen = !sundayOpen; emitFilter()"
          >
            <span class="toggle-dot"></span>
            日曜対応
          </button>
        </div>
      </div>

      <!-- クリア -->
      <button v-if="activeCount > 0" class="clear-btn" @click="clearAll">
        フィルタをクリア
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { MAJOR_DEPARTMENTS, MINOR_DEPARTMENTS } from '../data/hospitals.js'

const emit = defineEmits(['filter-change'])

const majorDepartments = MAJOR_DEPARTMENTS
const minorDepartments = MINOR_DEPARTMENTS
const selectedDepartments = ref([])
const openNow = ref(false)
const sundayOpen = ref(false)
const showMinor = ref(false)
const expanded = ref(true)

const activeCount = computed(() =>
  selectedDepartments.value.length + (openNow.value ? 1 : 0) + (sundayOpen.value ? 1 : 0)
)

function toggleDepartment(dept) {
  const idx = selectedDepartments.value.indexOf(dept)
  if (idx >= 0) {
    selectedDepartments.value.splice(idx, 1)
  } else {
    selectedDepartments.value.push(dept)
  }
  emitFilter()
}

function clearAll() {
  selectedDepartments.value = []
  openNow.value = false
  sundayOpen.value = false
  emitFilter()
}

function reset() {
  clearAll()
  expanded.value = true
  showMinor.value = false
}

function syncFilter(filter) {
  selectedDepartments.value = [...filter.departments]
  openNow.value = filter.openNow
  sundayOpen.value = filter.sundayOpen
}

function emitFilter() {
  emit('filter-change', {
    departments: [...selectedDepartments.value],
    openNow: openNow.value,
    sundayOpen: sundayOpen.value
  })
}

defineExpose({ reset, syncFilter })
</script>

<style scoped>
.filter-panel {
  display: flex;
  flex-direction: column;
}

.filter-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: none;
  border: none;
  padding: 0;
  cursor: pointer;
}

.filter-header-left {
  display: flex;
  align-items: center;
  gap: 6px;
}

.filter-label {
  font-size: 10px;
  font-weight: 700;
  color: #94a3b8;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

.active-badge {
  font-size: 10px;
  font-weight: 700;
  color: white;
  background: #6366f1;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.chevron {
  width: 16px;
  height: 16px;
  color: #9ca3af;
  transition: transform 0.2s ease;
}

.chevron.open {
  transform: rotate(180deg);
}

/* 折りたたみ時サマリー */
.active-summary {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-top: 8px;
}

.summary-tag {
  font-size: 11px;
  padding: 3px 10px;
  background: #eef2ff;
  color: #6366f1;
  border-radius: 100px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s;
}

.summary-tag:hover {
  background: #e0e7ff;
}

.summary-tag.green {
  background: #ecfdf5;
  color: #059669;
}

.summary-tag.green:hover {
  background: #d1fae5;
}

/* 展開時 */
.filter-body {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 10px;
}

.filter-section {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.section-label {
  font-size: 10px;
  font-weight: 600;
  color: #b0b8c4;
}

.filter-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}

.minor-chips {
  margin-top: 2px;
}

.chip {
  padding: 5px 13px;
  border: 1px solid #e2e8f0;
  border-radius: 100px;
  background: #f8fafc;
  font-size: 12.5px;
  color: #475569;
  cursor: pointer;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  font-weight: 500;
}

.chip:hover {
  border-color: #a5b4fc;
  background: #eef2ff;
  color: #4338ca;
}

.chip.active {
  background: #6366f1;
  border-color: #6366f1;
  color: white;
  box-shadow: 0 2px 8px rgba(99, 102, 241, 0.3);
}

.chip-more, .chip-less {
  border-style: dashed;
  color: #94a3b8;
  background: transparent;
}

.chip-more:hover, .chip-less:hover {
  color: #6366f1;
  border-color: #a5b4fc;
  background: #eef2ff;
}

.toggle-group {
  display: flex;
  gap: 6px;
}

.toggle-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 14px;
  border: 1px solid #e2e8f0;
  border-radius: 100px;
  background: #f8fafc;
  font-size: 12.5px;
  font-weight: 500;
  color: #64748b;
  cursor: pointer;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}

.toggle-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #cbd5e1;
  transition: all 0.2s;
}

.toggle-btn:hover {
  border-color: #a5b4fc;
}

.toggle-btn.active {
  background: #10b981;
  border-color: #10b981;
  color: white;
}

.toggle-btn.active .toggle-dot {
  background: white;
  box-shadow: 0 0 4px rgba(255,255,255,0.6);
}

.clear-btn {
  align-self: flex-start;
  background: none;
  border: none;
  color: #94a3b8;
  font-size: 11.5px;
  cursor: pointer;
  padding: 2px 0;
  font-weight: 500;
  transition: color 0.15s;
}

.clear-btn:hover {
  color: #6366f1;
}
</style>
