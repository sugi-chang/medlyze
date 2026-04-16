<template>
  <div class="location-input">
    <div class="filter-label">基準地点</div>
    <div class="location-controls">
      <button class="gps-btn" :class="{ loading: gpsLoading }" @click="useCurrentLocation" :disabled="gpsLoading">
        <svg viewBox="0 0 16 16" fill="none" class="btn-icon"><circle cx="8" cy="8" r="3" stroke="currentColor" stroke-width="1.5"/><path d="M8 1v3M8 12v3M1 8h3M12 8h3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
        {{ gpsLoading ? '取得中...' : '現在地を使う' }}
      </button>
      <div class="address-row">
        <input
          type="text"
          v-model="addressInput"
          class="address-input"
          placeholder="住所を入力（例: 名古屋市中区栄）"
          @keydown.enter="searchAddress"
        />
        <button class="search-btn" :disabled="!addressInput.trim() || searching" @click="searchAddress">
          <svg v-if="!searching" viewBox="0 0 16 16" fill="none" class="btn-icon"><circle cx="7" cy="7" r="4.5" stroke="currentColor" stroke-width="1.5"/><path d="M10.5 10.5L14 14" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
          <span v-else class="spinner"></span>
        </button>
      </div>
    </div>
    <div v-if="locationName" class="current-location">
      <div class="location-dot"></div>
      {{ locationName }}
    </div>
    <div v-if="errorMessage" class="error-message">{{ errorMessage }}</div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const emit = defineEmits(['location-change'])

const addressInput = ref('')
const gpsLoading = ref(false)
const searching = ref(false)
const locationName = ref('')
const errorMessage = ref('')

function useCurrentLocation() {
  if (!navigator.geolocation) {
    errorMessage.value = 'このブラウザでは位置情報を取得できません'
    return
  }
  gpsLoading.value = true
  errorMessage.value = ''

  navigator.geolocation.getCurrentPosition(
    async (position) => {
      const lat = position.coords.latitude
      const lng = position.coords.longitude
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&accept-language=ja`,
          { headers: { 'User-Agent': 'medlyze-prototype/0.1' } }
        )
        const data = await res.json()
        locationName.value = data.display_name?.split(',').slice(0, 3).join(' ') || `${lat.toFixed(4)}, ${lng.toFixed(4)}`
      } catch {
        locationName.value = `${lat.toFixed(4)}, ${lng.toFixed(4)}`
      }
      emit('location-change', { lat, lng, name: locationName.value })
      gpsLoading.value = false
    },
    (err) => {
      gpsLoading.value = false
      errorMessage.value = err.code === 1
        ? '位置情報の使用が許可されていません'
        : '位置情報を取得できませんでした'
    },
    { enableHighAccuracy: true, timeout: 10000 }
  )
}

async function searchAddress() {
  const query = addressInput.value.trim()
  if (!query) return
  searching.value = true
  errorMessage.value = ''

  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=1&countrycodes=jp&accept-language=ja`,
      { headers: { 'User-Agent': 'medlyze-prototype/0.1' } }
    )
    const results = await res.json()
    if (results.length === 0) {
      errorMessage.value = '住所が見つかりませんでした'
      searching.value = false
      return
    }
    const { lat, lon, display_name } = results[0]
    locationName.value = display_name.split(',').slice(0, 3).join(' ')
    emit('location-change', { lat: parseFloat(lat), lng: parseFloat(lon), name: locationName.value })
  } catch {
    errorMessage.value = '検索に失敗しました。もう一度お試しください'
  }
  searching.value = false
}

function reset() {
  addressInput.value = ''
  locationName.value = ''
  errorMessage.value = ''
}

defineExpose({ reset })
</script>

<style scoped>
.location-input {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.filter-label {
  font-size: 10px;
  font-weight: 700;
  color: #94a3b8;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

.location-controls {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.gps-btn {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 8px 14px;
  background: linear-gradient(135deg, #ecfdf5, #d1fae5);
  border: 1px solid #a7f3d0;
  border-radius: 10px;
  color: #059669;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}

.gps-btn:hover:not(:disabled) {
  box-shadow: 0 2px 12px rgba(5, 150, 105, 0.15);
  transform: translateY(-1px);
}

.gps-btn:disabled { opacity: 0.6; cursor: not-allowed; }

.gps-btn.loading { animation: pulse 1.2s ease-in-out infinite; }

@keyframes pulse {
  0%, 100% { opacity: 0.6; }
  50% { opacity: 1; }
}

.btn-icon { width: 15px; height: 15px; flex-shrink: 0; }

.address-row {
  display: flex;
  gap: 4px;
}

.address-input {
  flex: 1;
  padding: 8px 12px;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  font-size: 12.5px;
  outline: none;
  transition: all 0.2s;
  background: #f9fafb;
}

.address-input:focus {
  border-color: #a5b4fc;
  background: white;
  box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.08);
}

.address-input::placeholder { color: #cbd5e1; }

.search-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 38px;
  background: linear-gradient(135deg, #6366f1, #4f46e5);
  color: white;
  border: none;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.2s;
}

.search-btn:hover:not(:disabled) {
  box-shadow: 0 2px 12px rgba(99, 102, 241, 0.35);
}

.search-btn:disabled { opacity: 0.4; cursor: not-allowed; }

.spinner {
  width: 14px;
  height: 14px;
  border: 2px solid rgba(255,255,255,0.3);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 0.6s linear infinite;
}

@keyframes spin { to { transform: rotate(360deg); } }

.current-location {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 11.5px;
  color: #059669;
  font-weight: 500;
}

.location-dot {
  width: 8px;
  height: 8px;
  background: #10b981;
  border-radius: 50%;
  box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.2);
  flex-shrink: 0;
}

.error-message {
  font-size: 11.5px;
  color: #ef4444;
  font-weight: 500;
}
</style>
