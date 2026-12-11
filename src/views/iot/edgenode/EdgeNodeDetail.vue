<template>
  <el-drawer
    v-model="visible"
    :title="`节点详情 - ${data?.nodeName || '未命名节点'}`"
    size="50%"
    @close="handleClose"
  >
    <el-tabs v-model="activeTab" type="border-card">
      <el-tab-pane label="基本信息" name="basic">
        <el-descriptions :column="1" border>
          <el-descriptions-item label="节点ID">
            {{ data?.nodeId || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="节点名称">
            {{ data?.nodeName || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="在线状态">
            <el-tag v-if="data?.online" type="success">在线</el-tag>
            <el-tag v-else type="danger">离线</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="最后上线时间">
            {{ formatDetailDate(data?.lastOnlineTime) }}
          </el-descriptions-item>
          <el-descriptions-item label="最后离线时间">
            {{ formatDetailDate(data?.lastOfflineTime) }}
          </el-descriptions-item>
          <el-descriptions-item label="创建时间">
            {{ formatDetailDate(data?.createTime) }}
          </el-descriptions-item>
          <el-descriptions-item label="更新时间">
            {{ formatDetailDate(data?.updateTime) }}
          </el-descriptions-item>
        </el-descriptions>
      </el-tab-pane>

      <el-tab-pane label="位置信息" name="location">
        <el-descriptions :column="1" border>
          <el-descriptions-item label="经度">
            {{ data?.longitude ?? '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="纬度">
            {{ data?.latitude ?? '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="位置名称">
            {{ data?.locationName || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="区域">
            {{ data?.region || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="详细地址">
            {{ data?.address || '-' }}
          </el-descriptions-item>
          <el-descriptions-item v-if="data?.altitude" label="海拔">
            {{ data.altitude }}米
          </el-descriptions-item>
        </el-descriptions>
        <div
          v-if="data?.latitude && data?.longitude"
          id="detail-map"
          style="width: 100%; height: 70vh; margin-top: 20px"
        ></div>
        <el-empty v-else description="暂无位置信息" :image-size="100" />
      </el-tab-pane>

      <el-tab-pane label="其他信息" name="other">
        <el-descriptions :column="1" border>
          <el-descriptions-item label="描述">
            {{ data?.description || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="备注">
            {{ data?.remark || '-' }}
          </el-descriptions-item>
        </el-descriptions>
      </el-tab-pane>
    </el-tabs>
  </el-drawer>
</template>

<script setup lang="ts">
import { ref, watch, nextTick } from 'vue'
import { formatDate } from '@/utils/formatTime'
import Map from 'ol/Map'
import View from 'ol/View'
import VectorLayer from 'ol/layer/Vector'
import VectorSource from 'ol/source/Vector'
import { fromLonLat } from 'ol/proj'
import { defaults as defaultControls, MousePosition } from 'ol/control'
import { Style, Fill, Stroke, Circle as CircleStyle, Text } from 'ol/style'
import Feature from 'ol/Feature'
import Point from 'ol/geom/Point'
import GeoJSON from 'ol/format/GeoJSON'
import type { EdgeNodeVO } from '@/api/iot/edgenode'

defineOptions({ name: 'EdgeNodeDetail' })

const props = defineProps<{
  modelValue: boolean
  data: EdgeNodeVO | null
}>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
}>()

const visible = ref(false)
const activeTab = ref('basic')
let detailMap: Map | null = null

watch(
  () => props.modelValue,
  (newVal) => {
    visible.value = newVal
  }
)

watch(visible, (newVal) => {
  emit('update:modelValue', newVal)
  if (!newVal) {
    if (detailMap) {
      detailMap.setTarget(null)
      detailMap = null
    }
    activeTab.value = 'basic'
  }
})

watch(activeTab, (newVal) => {
  if (newVal === 'location' && !detailMap) {
    initMap()
  }
})

const formatDetailDate = (date: Date | string | null | undefined) => {
  if (!date) return '-'
  try {
    const d = new Date(date)
    if (isNaN(d.getTime())) return '-'
    return formatDate(d)
  } catch {
    return '-'
  }
}

const initMap = async () => {
  if (!props.data?.latitude || !props.data?.longitude) return

  if (detailMap) {
    return
  }

  nextTick(() => {
    setTimeout(async () => {
      const mapContainer = document.getElementById('detail-map')
      if (!mapContainer) {
        console.error('地图容器未找到')
        return
      }

      try {
        const centerCoord: [number, number] = [props.data.longitude, props.data.latitude]
        let geoJsonData: any = null
        let regionNames: string[] = []

        if (props.data.region) {
          regionNames = props.data.region.split('/')
          const adcode = await loadRegionInfo()
          if (adcode && regionNames.length > 0) {
            geoJsonData = await loadRegionGeoJson(adcode, regionNames)
          }
        }

        const layers: any[] = []

        if (geoJsonData) {
          const vectorSource = new VectorSource({
            features: new GeoJSON().readFeatures(geoJsonData, {
              dataProjection: 'EPSG:4326',
              featureProjection: 'EPSG:3857'
            })
          })

          const vectorLayer = new VectorLayer({
            source: vectorSource,
            style: (feature) => {
              const name = feature.get('name') || ''
              const isLastLevel =
                regionNames.length > 0 && name === regionNames[regionNames.length - 1]
              const fillColor = isLastLevel ? 'rgba(255, 215, 0, 0.4)' : 'rgba(74, 111, 165, 0.3)'
              return new Style({
                stroke: new Stroke({
                  color: '#1e3f66',
                  width: 2
                }),
                fill: new Fill({
                  color: fillColor
                }),
                text: new Text({
                  text: name,
                  font: '14px Microsoft YaHei',
                  fill: new Fill({
                    color: '#000'
                  }),
                  stroke: new Stroke({
                    color: '#fff',
                    width: 2
                  }),
                  placement: 'point',
                  textAlign: 'center',
                  textBaseline: 'middle'
                })
              })
            }
          })
          layers.push(vectorLayer)
        }

        const markerSource = new VectorSource()
        const markerLayer = new VectorLayer({
          source: markerSource,
          style: new Style({
            image: new CircleStyle({
              radius: 8,
              fill: new Fill({ color: 'rgba(52, 152, 219, 0.8)' }),
              stroke: new Stroke({ color: '#3498db', width: 2 })
            })
          })
        })

        const markerFeature = new Feature({
          geometry: new Point(fromLonLat(centerCoord))
        })
        markerSource.addFeature(markerFeature)
        layers.push(markerLayer)

        detailMap = new Map({
          target: 'detail-map',
          layers,
          view: new View({
            center: fromLonLat(centerCoord),
            zoom: 5
          }),
          controls: defaultControls({
            attribution: false,
            zoom: true,
            rotate: false
          }).extend([
            new MousePosition({
              coordinateFormat: (coordinate) => {
                return `经度: ${coordinate[0].toFixed(6)}, 纬度: ${coordinate[1].toFixed(6)}`
              },
              projection: 'EPSG:4326',
              className: 'mouse-position-control',
              target: 'detail-map'
            })
          ])
        })

        if (geoJsonData && layers[0]) {
          const extent = layers[0].getSource()?.getExtent()
          if (extent && extent[0] !== Infinity) {
            detailMap.getView()?.fit(extent, {
              padding: [50, 50, 50, 50],
              maxZoom: 15
            })
          }
        }
      } catch (error) {
        console.error('地图初始化失败:', error)
      }
    }, 300)
  })
}

const regionInfo = ref<any>(null)

const loadRegionInfo = async () => {
  if (!regionInfo.value) {
    try {
      const response = await fetch('/geo/ChinaGeoJson/info.json')
      if (response.ok) {
        regionInfo.value = await response.json()
      }
    } catch (e) {
      console.error('加载区域信息失败:', e)
    }
  }

  if (props.data.region) {
    const regionNames = props.data.region.split('/')
    if (regionNames.length > 0) {
      for (const [key, value] of Object.entries(regionInfo.value || {})) {
        if (value.name === regionNames[regionNames.length - 1]) {
          return parseInt(key)
        }
      }
    }
  }
  return null
}

const loadRegionGeoJson = async (adcode: number, regionNames: string[]) => {
  const adcodeStr = String(adcode)
  const allFeatures: any[] = []

  try {
    if (regionNames.length >= 1) {
      const provinceResponse = await fetch(
        `/geo/ChinaGeoJson/province/${adcodeStr.substring(0, 2)}0000.json`
      )
      if (provinceResponse.ok) {
        try {
          const data = await provinceResponse.json()
          allFeatures.push(...(data.features || []))
        } catch (e) {
          console.log('province data parse error')
        }
      }
    }

    if (regionNames.length >= 2) {
      const cityResponse = await fetch(
        `/geo/ChinaGeoJson/citys/${adcodeStr.substring(0, 4)}00.json`
      )
      if (cityResponse.ok) {
        try {
          const data = await cityResponse.json()
          allFeatures.push(...(data.features || []))
        } catch (e) {
          console.log('citys data parse error')
        }
      }
    }

    if (regionNames.length >= 2) {
      const countyResponse = await fetch(`/geo/ChinaGeoJson/county/${adcodeStr}.json`)
      if (countyResponse.ok) {
        try {
          const data = await countyResponse.json()
          allFeatures.push(...(data.features || []))
        } catch (e) {
          console.log('county data parse error')
        }
      }
    }

    if (allFeatures.length > 0) {
      return {
        type: 'FeatureCollection',
        features: allFeatures
      }
    }
  } catch (e) {
    console.error('加载区域 GeoJSON 失败:', e)
  }

  return null
}

const handleClose = () => {
  visible.value = false
}
</script>

<style scoped>
:deep(.mouse-position-control) {
  position: absolute;
  bottom: 10px;
  right: 10px;
  background: rgba(255, 255, 255, 0.9);
  padding: 8px 12px;
  border-radius: 4px;
  font-size: 12px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

:deep(.ol-zoom) {
  margin: 15px;
  display: flex !important;
  flex-direction: column !important;
  gap: 8px !important;
}

:deep(.ol-zoom-in),
:deep(.ol-zoom-out) {
  width: 36px !important;
  height: 36px !important;
  font-size: 20px !important;
  line-height: 36px !important;
  background: #1e3f66;
  color: #fff;
  border: none;
  margin: 0 !important;
}

:deep(.ol-zoom-in:hover),
:deep(.ol-zoom-out:hover) {
  background: #2a5688;
}
</style>
