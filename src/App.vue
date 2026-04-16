<template>
  <div class="app">
    <header class="app-header">
      <div class="header-brand" @click="resetAll" title="初期表示に戻す">
        <h1 class="app-title">medlyze</h1>
        <span class="app-version">beta</span>
      </div>
      <p class="app-tagline">迷わず選べる病院検索</p>
    </header>

    <div class="app-body">
      <!-- サイドバー -->
      <aside class="sidebar">
        <div :class="['sidebar-filters', { collapsed: filtersHidden }]">
          <LocationInput ref="locationInputRef" @location-change="onLocationChange" />
          <FilterPanel ref="filterPanelRef" @filter-change="onFilterChange" />
        </div>

        <div class="result-summary" @click="filtersHidden = !filtersHidden">
          <span class="result-count">{{ filteredHospitals.length }}</span>
          件の病院
          <span v-if="baseLocation" class="result-sort">・距離順</span>
          <svg :class="['result-chevron', { open: !filtersHidden }]" viewBox="0 0 16 16" fill="none">
            <path d="M4 6l4 4 4-4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>

        <!-- フィルタ非表示時の選択中条件 -->
        <div v-if="filtersHidden && hasActiveFilter" class="active-filters-bar">
          <span
            v-for="dept in activeFilter.departments"
            :key="dept"
            class="af-tag"
            @click.stop="removeDepartment(dept)"
          >{{ dept }}<span class="af-x">&times;</span></span>
          <span v-if="activeFilter.openNow" class="af-tag green" @click.stop="toggleFilterFlag('openNow')">
            今やっている<span class="af-x">&times;</span>
          </span>
          <span v-if="activeFilter.sundayOpen" class="af-tag green" @click.stop="toggleFilterFlag('sundayOpen')">
            日曜対応<span class="af-x">&times;</span>
          </span>
        </div>

        <div class="card-list" @scroll="onCardListScroll">
          <HospitalCard
            v-for="hospital in filteredHospitals"
            :key="hospital.id"
            :hospital="hospital"
            :is-selected="selectedHospital?.id === hospital.id"
            @select="onSelectHospital"
          />
          <div v-if="filteredHospitals.length === 0" class="no-results">
            <div class="no-results-icon">&#x1F50D;</div>
            <p>条件に合う病院が見つかりませんでした</p>
            <p class="no-results-hint">フィルタを変更してみてください</p>
          </div>
        </div>
      </aside>

      <!-- 地図 -->
      <main class="map-area">
        <MapView
          ref="mapViewRef"
          :hospitals="filteredHospitals"
          :selected-hospital="selectedHospital"
          :base-location="baseLocation"
          @select-hospital="onSelectHospital"
        />
      </main>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import MapView from './components/MapView.vue'
import FilterPanel from './components/FilterPanel.vue'
import HospitalCard from './components/HospitalCard.vue'
import LocationInput from './components/LocationInput.vue'
import { hospitals } from './data/hospitals.js'

const selectedHospital = ref(null)
const baseLocation = ref(null)
const activeFilter = ref({ departments: [], openNow: false, sundayOpen: false })
const mapViewRef = ref(null)
const filterPanelRef = ref(null)
const locationInputRef = ref(null)
const filtersHidden = ref(false)
let lastScrollTop = 0
let scrollLocked = false

function calcDistance(lat1, lng1, lat2, lng2) {
  const R = 6371
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLng = (lng2 - lng1) * Math.PI / 180
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

function isOpenNow(hospital) {
  if (!hospital.schedule) return false
  const jsDay = new Date().getDay()
  const schedIdx = jsDay === 0 ? 6 : jsDay - 1
  const s = hospital.schedule[schedIdx]
  if (!s) return false

  const now = new Date()
  const mins = now.getHours() * 60 + now.getMinutes()

  if (s.am && hospital.amHours) {
    const [start, end] = hospital.amHours.split(' - ')
    const [sh, sm] = start.split(':').map(Number)
    const [eh, em] = end.split(':').map(Number)
    if (mins >= sh * 60 + sm && mins < eh * 60 + em) return true
  }
  if (s.pm && hospital.pmHours) {
    const [start, end] = hospital.pmHours.split(' - ')
    const [sh, sm] = start.split(':').map(Number)
    const [eh, em] = end.split(':').map(Number)
    if (mins >= sh * 60 + sm && mins < eh * 60 + em) return true
  }
  return false
}

const filteredHospitals = computed(() => {
  let result = hospitals.map(h => ({
    ...h,
    distance: baseLocation.value
      ? calcDistance(baseLocation.value.lat, baseLocation.value.lng, h.lat, h.lng)
      : null
  }))

  if (activeFilter.value.departments.length > 0) {
    result = result.filter(h =>
      h.departments.some(d => activeFilter.value.departments.includes(d))
    )
  }

  if (activeFilter.value.openNow) {
    result = result.filter(h => isOpenNow(h))
  }

  if (activeFilter.value.sundayOpen) {
    result = result.filter(h =>
      h.schedule && h.schedule[6] !== null
    )
  }

  if (baseLocation.value) {
    result.sort((a, b) => a.distance - b.distance)
  }

  return result
})

const hasActiveFilter = computed(() =>
  activeFilter.value.departments.length > 0 || activeFilter.value.openNow || activeFilter.value.sundayOpen
)

function onLocationChange(location) {
  baseLocation.value = { lat: location.lat, lng: location.lng }
}

function removeDepartment(dept) {
  activeFilter.value = {
    ...activeFilter.value,
    departments: activeFilter.value.departments.filter(d => d !== dept)
  }
  filterPanelRef.value?.syncFilter(activeFilter.value)
}

function toggleFilterFlag(flag) {
  activeFilter.value = {
    ...activeFilter.value,
    [flag]: false
  }
  filterPanelRef.value?.syncFilter(activeFilter.value)
}

function onFilterChange(filter) {
  activeFilter.value = filter
  if (selectedHospital.value && !filteredHospitals.value.find(h => h.id === selectedHospital.value.id)) {
    selectedHospital.value = null
  }
  // フィルタ変更後はスクロールイベントを一時無視（レイアウト変更によるゴースト発火防止）
  lastScrollTop = 0
  scrollLocked = true
  setTimeout(() => { scrollLocked = false }, 300)
}

function onSelectHospital(hospital) {
  selectedHospital.value = selectedHospital.value?.id === hospital.id ? null : hospital
}

function onCardListScroll(e) {
  if (scrollLocked) return
  const scrollTop = e.target.scrollTop
  const delta = scrollTop - lastScrollTop
  if (delta > 10 && scrollTop > 50) {
    filtersHidden.value = true
  } else if (delta < -10) {
    filtersHidden.value = false
  }
  lastScrollTop = scrollTop
}

function resetAll() {
  selectedHospital.value = null
  baseLocation.value = null
  activeFilter.value = { departments: [], openNow: false, sundayOpen: false }
  filtersHidden.value = false
  filterPanelRef.value?.reset()
  locationInputRef.value?.reset()
  mapViewRef.value?.resetView()
}
</script>

<style>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Hiragino Kaku Gothic ProN', 'Noto Sans JP', sans-serif;
  background: #f8fafc;
  color: #111827;
  -webkit-font-smoothing: antialiased;
}

.app {
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
}

/* ヘッダー */
.app-header {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 10px 20px;
  background: rgba(255, 255, 255, 0.85);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border-bottom: 1px solid rgba(0, 0, 0, 0.06);
  z-index: 10;
}

.header-brand {
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  transition: opacity 0.15s;
}

.header-brand:hover {
  opacity: 0.7;
}

.app-title {
  font-size: 21px;
  font-weight: 800;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  letter-spacing: -0.03em;
}

.app-version {
  font-size: 9px;
  font-weight: 700;
  color: #6366f1;
  background: #eef2ff;
  padding: 1px 6px;
  border-radius: 100px;
  letter-spacing: 0.05em;
  text-transform: uppercase;
}

.app-tagline {
  font-size: 12px;
  color: #9ca3af;
  font-weight: 500;
}

/* メインレイアウト */
.app-body {
  display: flex;
  flex: 1;
  overflow: hidden;
}

.sidebar {
  width: 390px;
  min-width: 390px;
  display: flex;
  flex-direction: column;
  background: white;
  border-right: 1px solid #f1f5f9;
  overflow: hidden;
}

.sidebar-filters {
  padding: 16px;
  border-bottom: 1px solid #f1f5f9;
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-height: 500px;
  overflow: hidden;
  transition: max-height 0.3s cubic-bezier(0.4, 0, 0.2, 1),
              padding 0.3s cubic-bezier(0.4, 0, 0.2, 1),
              opacity 0.2s ease;
  opacity: 1;
}

.sidebar-filters.collapsed {
  max-height: 0;
  padding-top: 0;
  padding-bottom: 0;
  opacity: 0;
  border-bottom: none;
}

.result-summary {
  padding: 10px 16px;
  font-size: 12px;
  color: #9ca3af;
  font-weight: 500;
  border-bottom: 1px solid #f9fafb;
  background: #fafbfc;
  cursor: pointer;
  display: flex;
  align-items: center;
  transition: background 0.15s;
  user-select: none;
}

.result-summary:hover {
  background: #f1f5f9;
}

.result-chevron {
  width: 14px;
  height: 14px;
  color: #9ca3af;
  margin-left: auto;
  transition: transform 0.2s ease;
}

.result-chevron.open {
  transform: rotate(180deg);
}

.active-filters-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  padding: 8px 12px;
  background: #fafbfc;
  border-bottom: 1px solid #f1f5f9;
  animation: slideDown 0.2s ease;
}

@keyframes slideDown {
  from { opacity: 0; transform: translateY(-6px); }
  to { opacity: 1; transform: translateY(0); }
}

.af-tag {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  font-weight: 600;
  padding: 3px 8px 3px 10px;
  background: #eef2ff;
  color: #6366f1;
  border-radius: 100px;
  cursor: pointer;
  transition: all 0.15s;
}

.af-tag:hover {
  background: #e0e7ff;
}

.af-tag.green {
  background: #ecfdf5;
  color: #059669;
}

.af-tag.green:hover {
  background: #d1fae5;
}

.af-x {
  font-size: 14px;
  line-height: 1;
  opacity: 0.5;
  margin-left: 1px;
}

.af-tag:hover .af-x {
  opacity: 1;
}

.result-count {
  font-weight: 800;
  color: #6366f1;
  font-size: 14px;
}

.result-sort {
  color: #6366f1;
}

.card-list {
  flex: 1;
  overflow-y: auto;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.card-list::-webkit-scrollbar {
  width: 4px;
}

.card-list::-webkit-scrollbar-track {
  background: transparent;
}

.card-list::-webkit-scrollbar-thumb {
  background: #e5e7eb;
  border-radius: 100px;
}

.card-list::-webkit-scrollbar-thumb:hover {
  background: #d1d5db;
}

.no-results {
  text-align: center;
  padding: 48px 20px;
}

.no-results-icon {
  font-size: 32px;
  margin-bottom: 12px;
}

.no-results p {
  color: #6b7280;
  font-size: 14px;
  font-weight: 500;
}

.no-results-hint {
  color: #9ca3af !important;
  font-size: 12.5px !important;
  margin-top: 4px;
}

.map-area {
  flex: 1;
}
</style>
