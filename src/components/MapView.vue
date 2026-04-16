<template>
  <div class="map-wrapper">
    <div ref="mapContainer" class="map-container"></div>
    <button
      v-if="baseLocation"
      class="recenter-btn"
      @click="recenter"
      title="基準地点に戻る"
    >
      <svg viewBox="0 0 16 16" fill="none" class="recenter-icon"><circle cx="8" cy="8" r="3" stroke="currentColor" stroke-width="1.5"/><path d="M8 1v3M8 12v3M1 8h3M12 8h3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
    </button>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue'
import L from 'leaflet'

const props = defineProps({
  hospitals: { type: Array, required: true },
  selectedHospital: { type: Object, default: null },
  baseLocation: { type: Object, default: null }
})

const emit = defineEmits(['select-hospital'])

const mapContainer = ref(null)
let map = null
let markers = []
let baseMarker = null

const NAGOYA_CENTER = [35.1681, 136.9089]
const DEFAULT_ZOOM = 13

function createHospitalIcon(isSelected) {
  if (isSelected) {
    return L.divIcon({
      className: 'custom-marker',
      html: `<div style="
        width: 32px; height: 32px;
        background: #6366f1;
        border: 3px solid white;
        border-radius: 50% 50% 50% 0;
        transform: rotate(-45deg);
        box-shadow: 0 3px 12px rgba(99,102,241,0.5);
      "><div style="
        width: 10px; height: 10px;
        background: white;
        border-radius: 50%;
        position: absolute;
        top: 50%; left: 50%;
        transform: translate(-50%, -50%);
      "></div></div>`,
      iconSize: [32, 32],
      iconAnchor: [16, 32]
    })
  }
  return L.divIcon({
    className: 'custom-marker',
    html: `<div style="
      width: 12px; height: 12px;
      background: #6366f1;
      border: 2.5px solid white;
      border-radius: 50%;
      box-shadow: 0 2px 8px rgba(99,102,241,0.4);
    "></div>`,
    iconSize: [12, 12],
    iconAnchor: [6, 6]
  })
}

const baseIcon = L.divIcon({
  className: 'base-marker',
  html: `<div style="
    width: 20px; height: 20px;
    background: #10b981;
    border: 3px solid white;
    border-radius: 50%;
    box-shadow: 0 0 0 4px rgba(16,185,129,0.25), 0 2px 8px rgba(0,0,0,0.2);
  "></div>`,
  iconSize: [20, 20],
  iconAnchor: [10, 10]
})

function updateMarkers() {
  markers.forEach(m => map.removeLayer(m))
  markers = []

  props.hospitals.forEach(hospital => {
    const isSelected = props.selectedHospital?.id === hospital.id
    const marker = L.marker([hospital.lat, hospital.lng], {
      icon: createHospitalIcon(isSelected)
    })
    marker.on('click', () => emit('select-hospital', hospital))

    marker.bindTooltip(hospital.name, {
      direction: 'top',
      offset: isSelected ? [0, -34] : [0, -8],
      className: 'hospital-tooltip'
    })

    marker.addTo(map)
    markers.push(marker)
  })
}

function updateBaseMarker() {
  if (baseMarker) {
    map.removeLayer(baseMarker)
    baseMarker = null
  }
  if (props.baseLocation) {
    baseMarker = L.marker([props.baseLocation.lat, props.baseLocation.lng], {
      icon: baseIcon,
      zIndexOffset: 1000
    })
    baseMarker.bindTooltip('基準地点', {
      direction: 'top',
      offset: [0, -14],
      className: 'base-tooltip'
    })
    baseMarker.addTo(map)
    map.setView([props.baseLocation.lat, props.baseLocation.lng], 14)
  }
}

function recenter() {
  if (props.baseLocation && map) {
    map.setView([props.baseLocation.lat, props.baseLocation.lng], 14, { animate: true })
  }
}

function resetView() {
  if (map) {
    map.setView(NAGOYA_CENTER, DEFAULT_ZOOM, { animate: true })
  }
}

defineExpose({ resetView })

onMounted(() => {
  map = L.map(mapContainer.value, {
    zoomControl: false,
    zoomSnap: 0,
    wheelPxPerZoomLevel: 45
  }).setView(NAGOYA_CENTER, DEFAULT_ZOOM)

  L.control.zoom({ position: 'topright' }).addTo(map)

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    maxZoom: 19
  }).addTo(map)

  updateMarkers()
  updateBaseMarker()
})

onUnmounted(() => {
  if (map) {
    map.remove()
    map = null
  }
})

watch(() => props.hospitals, updateMarkers, { deep: true })
watch(() => props.selectedHospital, (hospital) => {
  updateMarkers()
  if (hospital) {
    map.panTo([hospital.lat, hospital.lng], { animate: true, duration: 0.4 })
  }
})
watch(() => props.baseLocation, updateBaseMarker, { deep: true })
</script>

<style scoped>
.map-wrapper {
  width: 100%;
  height: 100%;
  position: relative;
}

.map-container {
  width: 100%;
  height: 100%;
}

.recenter-btn {
  position: absolute;
  bottom: 24px;
  right: 16px;
  z-index: 1000;
  width: 40px;
  height: 40px;
  background: white;
  border: none;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.12);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}

.recenter-btn:hover {
  background: #ecfdf5;
  box-shadow: 0 4px 16px rgba(16, 185, 129, 0.2);
  transform: translateY(-1px);
}

.recenter-icon {
  width: 18px;
  height: 18px;
  color: #10b981;
}
</style>

<style>
.hospital-tooltip, .base-tooltip {
  font-size: 12.5px;
  font-weight: 600;
  border-radius: 8px;
  padding: 6px 12px;
  box-shadow: 0 4px 16px rgba(0,0,0,0.12);
  border: none;
}
.leaflet-control-zoom {
  border: none !important;
  box-shadow: 0 2px 12px rgba(0,0,0,0.1) !important;
  border-radius: 12px !important;
  overflow: hidden;
}

.leaflet-control-zoom a {
  width: 36px !important;
  height: 36px !important;
  line-height: 36px !important;
  font-size: 18px !important;
  color: #6366f1 !important;
  background: white !important;
  border: none !important;
  border-bottom: 1px solid #f1f5f9 !important;
  transition: background 0.15s !important;
}

.leaflet-control-zoom a:hover {
  background: #eef2ff !important;
  color: #4f46e5 !important;
}

.leaflet-control-zoom a:last-child {
  border-bottom: none !important;
}
</style>
