<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
      v-loading="formLoading"
    >
      <el-form-item label="节点ID" prop="nodeId">
        <el-input
          v-model="formData.nodeId"
          placeholder="请输入节点ID"
          :disabled="formType === 'update'"
        />
      </el-form-item>
      <el-form-item label="节点名称" prop="nodeName">
        <el-input v-model="formData.nodeName" placeholder="请输入节点名称" />
      </el-form-item>
      <el-form-item label="区域" prop="region">
        <el-cascader
          v-model="regionSelect"
          :options="regionOptions"
          :props="{ value: 'value', label: 'label', children: 'children', checkStrictly: true }"
          placeholder="请选择省/市/区"
          clearable
          filterable
          style="width: 100%"
          @change="handleRegionChange"
        />
      </el-form-item>
      <el-form-item label="详细地址" prop="address">
        <el-input v-model="formData.address" placeholder="请输入详细地址" />
      </el-form-item>
      <el-form-item label="位置名称" prop="locationName">
        <el-input v-model="formData.locationName" placeholder="请输入位置名称" />
      </el-form-item>
      <el-form-item label="坐标信息" prop="coordinates">
        <el-row :gutter="10">
          <el-col :span="10">
            <el-input v-model="formData.latitude" placeholder="纬度">
              <template #prepend>纬度</template>
            </el-input>
          </el-col>
          <el-col :span="10">
            <el-input v-model="formData.longitude" placeholder="经度">
              <template #prepend>经度</template>
            </el-input>
          </el-col>
          <el-col :span="4">
            <el-button type="primary" @click="openMapDialog">定位</el-button>
          </el-col>
        </el-row>
      </el-form-item>
      <el-form-item label="描述" prop="description">
        <el-input
          v-model="formData.description"
          type="textarea"
          :rows="3"
          placeholder="请输入描述"
        />
      </el-form-item>
      <el-form-item label="备注" prop="remark">
        <el-input v-model="formData.remark" type="textarea" :rows="3" placeholder="请输入备注" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>

  <Dialog v-model="mapVisible" title="选择位置" width="800px">
    <div id="map-container" style="width: 100%; height: 500px"></div>
    <template #footer>
      <el-button @click="mapVisible = false">取 消</el-button>
      <el-button type="primary" @click="confirmLocation">确 定</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { EdgeNodeApi } from '@/api/iot/edgenode'
import Map from 'ol/Map'
import View from 'ol/View'
import VectorLayer from 'ol/layer/Vector'
import VectorSource from 'ol/source/Vector'
import GeoJSON from 'ol/format/GeoJSON'
import { fromLonLat, toLonLat } from 'ol/proj'
import { defaults as defaultControls, MousePosition } from 'ol/control'
import { Style, Text, Fill, Stroke, Circle as CircleStyle } from 'ol/style'
import Feature from 'ol/Feature'
import Point from 'ol/geom/Point'

defineOptions({ name: 'EdgeNodeForm' })

const message = useMessage()

const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formRef = ref()

const mapVisible = ref(false)
let map: Map | null = null
const selectedCoord = ref<[number, number] | null>(null)
const regionSelect = ref<string[]>([])
const regionOptions = ref<any[]>([])

watch(mapVisible, (visible) => {
  if (!visible && map) {
    map.setTarget(undefined)
    map = null
  }
  if (visible) {
    nextTick(async () => {
      loadMapForCurrentRegion()
    })
  }
})

watch(regionSelect, async () => {
  if (mapVisible.value && map) {
    await loadRegionData()
    loadMapForCurrentRegion()
  }
})

const loadMapForCurrentRegion = async () => {
  let centerCoord: [number, number] = [105, 36]
  let zoomLevel = 4
  let regionAdcode: number | undefined = undefined

  if (regionSelect.value && regionSelect.value.length > 0) {
    const adcode = regionSelect.value[regionSelect.value.length - 1]
    const regionData = regionInfo.value[String(adcode)]

    const regionNames = regionSelect.value.map((code: string) => {
      const data = regionInfo.value[code]
      return data ? data.name : ''
    })

    if (regionData && regionData.center) {
      centerCoord = regionData.center
      zoomLevel = 12
      regionAdcode = adcode
    }

    initMap(centerCoord, zoomLevel, regionAdcode, regionNames)
  } else {
    initMap(centerCoord, zoomLevel)
  }
}

const formData = ref<any>({
  id: undefined,
  nodeId: undefined,
  nodeName: undefined,
  latitude: undefined,
  longitude: undefined,
  altitude: 0,
  locationName: undefined,
  address: undefined,
  region: undefined,
  description: undefined,
  remark: undefined
})

const formRules = reactive({
  nodeId: [{ required: true, message: '请输入节点ID', trigger: 'blur' }]
})

const regionInfo = ref<any>(null)

const loadRegionData = async () => {
  if (!regionInfo.value) {
    const response = await fetch('/geo/ChinaGeoJson/info.json')
    regionInfo.value = await response.json()
  }

  const convertToCascader = (data: any, adcodeKey?: string): any[] => {
    if (!data || !data.children) return []

    return data.children.map((item: any) => {
      const nextAdcode = String(item.adcode)
      const nextData = regionInfo.value[nextAdcode]
      const hasChildren = nextData && nextData.children && nextData.children.length > 0

      return {
        value: item.adcode,
        label: item.name,
        children: hasChildren ? convertToCascader(nextData, nextAdcode) : undefined
      }
    })
  }

  const cascaderData = convertToCascader(regionInfo.value['100000'])
  return cascaderData
}

const tryLoadStreets = async (provinceName: string, cityName: string, countyName: string) => {
  const paths = [
    `/geo/ChinaGeoJson/streets/${provinceName}/${cityName}/${countyName}.json`,
    `/geo/ChinaGeoJson/streets/${provinceName}/${countyName}/${countyName}.json`
  ]

  const nameWithoutSuffix = countyName.replace(/市$/, '').replace(/县$/, '')
  if (countyName.endsWith('市')) {
    paths.push(`/geo/ChinaGeoJson/streets/${provinceName}/${cityName}/${nameWithoutSuffix}县.json`)
  } else if (countyName.endsWith('县')) {
    paths.push(`/geo/ChinaGeoJson/streets/${provinceName}/${cityName}/${nameWithoutSuffix}市.json`)
  }

  for (const path of paths) {
    console.log('Trying streets path:', path)
    try {
      const response = await fetch(path)
      if (response.ok) {
        return await response.json()
      }
    } catch (e) {
      continue
    }
  }
  return null
}

const loadRegionGeoJson = async (adcode: number, regionNames?: string[]) => {
  const adcodeStr = String(adcode)
  const allFeatures: any[] = []

  if (regionNames && regionNames.length >= 1) {
    const provinceName = regionNames[0]
    const provinceResponse = await fetch(
      `/geo/ChinaGeoJson/province/${adcodeStr.substring(0, 2)}0000.json`
    )
    if (provinceResponse.ok) {
      try {
        const data = await provinceResponse.json()
        allFeatures.push(...(data.features || []))
      } catch (e) {
        console.log('province data parse error, ignoring')
      }
    }
  }

  if (regionNames && regionNames.length >= 2) {
    const provinceName = regionNames[0]
    const cityName = regionNames[1]
    const cityResponse = await fetch(`/geo/ChinaGeoJson/citys/${adcodeStr.substring(0, 4)}00.json`)
    if (cityResponse.ok) {
      try {
        const data = await cityResponse.json()
        allFeatures.push(...(data.features || []))
      } catch (e) {
        console.log('citys data parse error, ignoring')
      }
    }
  }

  if (regionNames && regionNames.length >= 2) {
    const provinceName = regionNames[0]
    const cityName = regionNames[1]
    const countyName = regionNames[2]
    console.log('regionNames check - length:', regionNames.length, 'countyName:', countyName)

    if (countyName) {
      const countyResponse = await fetch(`/geo/ChinaGeoJson/county/${adcodeStr}.json`)
      if (countyResponse.ok) {
        try {
          const data = await countyResponse.json()
          allFeatures.push(...(data.features || []))
        } catch (e) {
          console.log('county data parse error, ignoring')
        }
      }

      let streetsData = await tryLoadStreets(provinceName, cityName, countyName)
      if (streetsData) {
        allFeatures.push(...(streetsData.features || []))
      }
    } else if (regionNames.length === 2) {
      console.log('Direct-controlled municipality, trying:', provinceName, cityName)
      const directStreetsResponse = await fetch(
        `/geo/ChinaGeoJson/streets/${provinceName}/${provinceName}/${cityName}.json`
      )
      console.log('Direct response status:', directStreetsResponse.status)
      if (directStreetsResponse.ok) {
        try {
          const data = await directStreetsResponse.json()
          allFeatures.push(...(data.features || []))
        } catch (e) {
          console.log('direct streets data parse error, ignoring')
        }
      }
    }
  }

  if (allFeatures.length > 0) {
    return {
      type: 'FeatureCollection',
      features: allFeatures
    }
  }

  return null
}

const initMap = async (
  center?: [number, number],
  zoom?: number,
  regionAdcode?: number,
  regionNames?: string[]
) => {
  if (map) {
    map.setTarget(undefined)
    map = null
  }

  const viewCenter = center || [105, 36]
  const viewZoom = zoom || 4

  let geoJsonData: any = null

  console.log('initMap called, regionAdcode:', regionAdcode, 'regionNames:', regionNames)

  if (regionAdcode) {
    geoJsonData = await loadRegionGeoJson(regionAdcode, regionNames)
    console.log(
      'Loaded GeoJSON:',
      geoJsonData ? `success (${geoJsonData.features?.length} features)` : 'null'
    )
  }

  if (!geoJsonData) {
    console.log('No GeoJSON data available')
    return
  }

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
        regionNames && regionNames.length > 0 && name === regionNames[regionNames.length - 1]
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

  map = new Map({
    target: 'map-container',
    layers: [vectorLayer],
    view: new View({
      center: fromLonLat(viewCenter),
      zoom: viewZoom
    }),
    controls: defaultControls({ zoom: true, rotate: false, attribution: false }).extend([
      new MousePosition({
        coordinateFormat: (coord) => {
          if (!coord) return ''
          return `经度: ${coord[0].toFixed(6)}, 纬度: ${coord[1].toFixed(6)}`
        },
        projection: 'EPSG:4326',
        className: 'mouse-position-control'
      })
    ])
  })

  const extent = vectorSource.getExtent()
  console.log('Vector extent:', extent)
  if (extent && !isNaN(extent[0]) && !isNaN(extent[2])) {
    setTimeout(() => {
      map.getView().fit(extent, { padding: [50, 50, 50, 50], duration: 500 })
    }, 100)
  }

  console.log('Map created, viewCenter:', viewCenter, 'viewZoom:', viewZoom)

  let clickMarker: any = null
  map.on('click', (evt) => {
    const coord = evt.coordinate
    const lonLat = toLonLat(coord)
    selectedCoord.value = [lonLat[1], lonLat[0]]

    if (clickMarker) {
      vectorSource.removeFeature(clickMarker)
    }
    const pointFeature = new Feature({
      geometry: new Point(coord)
    })
    pointFeature.setStyle(
      new Style({
        image: new CircleStyle({
          radius: 2,
          fill: new Fill({ color: '#ff0000' })
        })
      })
    )
    vectorSource.addFeature(pointFeature)
    clickMarker = pointFeature
  })
}

const openMapDialog = async () => {
  selectedCoord.value = null
  mapVisible.value = true
}

const confirmLocation = () => {
  if (selectedCoord.value) {
    formData.value.latitude = selectedCoord.value[0].toFixed(6)
    formData.value.longitude = selectedCoord.value[1].toFixed(6)
  }
  mapVisible.value = false
}

const handleRegionChange = async (values: any[]) => {
  if (values && values.length > 0) {
    const names = values.map((code) => {
      const data = regionInfo.value[String(code)]
      return data ? data.name : ''
    })
    formData.value.region = names.join('/')
    formData.value.regionCodes = values.join(',')
  } else {
    formData.value.region = undefined
    formData.value.regionCodes = undefined
  }
}

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = type === 'create' ? '新增节点' : '编辑节点'
  formType.value = type
  resetForm()

  regionOptions.value = await loadRegionData()

  if (id) {
    formLoading.value = true
    try {
      const data = await EdgeNodeApi.getEdgeNode(id)
      Object.assign(formData.value, data)

      if (data.regionCodes) {
        regionSelect.value = data.regionCodes.split(',').map(Number)
      } else if (data.region) {
        const names = data.region.split('/')
        await loadRegionData()

        const findAdcodeByName = (searchName: string, searchData: any): number | null => {
          if (!searchData || !searchData.children) return null
          for (const child of searchData.children) {
            if (child.name === searchName) {
              return child.adcode
            }
          }
          return null
        }

        const adcodes: number[] = []
        let currentData = regionInfo.value['100000']

        for (const name of names) {
          const adcode = findAdcodeByName(name, currentData)
          if (adcode) {
            adcodes.push(adcode)
            currentData = regionInfo.value[String(adcode)]
          }
        }

        if (adcodes.length > 0) {
          regionSelect.value = adcodes
        }
      }
    } finally {
      formLoading.value = false
    }
  }
}

const resetForm = () => {
  formData.value = {
    id: undefined,
    nodeId: undefined,
    nodeName: undefined,
    latitude: undefined,
    longitude: undefined,
    altitude: 0,
    locationName: undefined,
    address: undefined,
    region: undefined,
    regionCodes: undefined,
    description: undefined,
    remark: undefined
  }
  regionSelect.value = []
  selectedCoord.value = null
  formRef.value?.resetFields()
}

const submitForm = async () => {
  await formRef.value.validate()
  formLoading.value = true
  try {
    const data = { ...formData.value }
    if (formType.value === 'create') {
      await EdgeNodeApi.createEdgeNode(data)
      message.success('新增成功')
    } else {
      await EdgeNodeApi.updateEdgeNode(data)
      message.success('修改成功')
    }
    dialogVisible.value = false
    emit('success')
  } finally {
    formLoading.value = false
  }
}

const emit = defineEmits(['success'])
defineExpose({ open })
</script>

<style scoped>
:deep(.mouse-position-control) {
  background: rgba(255, 255, 255, 0.9);
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  color: #1e3f66;
  width: 200px !important;
  white-space: nowrap;
  overflow: hidden;
  top: 10px;
  left: 10px;
  right: auto;
}
:deep(#map-container) {
  border: 1px solid #ddd;
}
:deep(.ol-zoom) {
  margin: 15px;
}
:deep(.ol-zoom-in),
:deep(.ol-zoom-out) {
  width: 36px !important;
  height: 36px !important;
  font-size: 20px !important;
  border-radius: 6px;
  background: #1e3f66;
  color: #fff;
  border: none;
}
:deep(.ol-zoom-in:hover),
:deep(.ol-zoom-out:hover) {
  background: #2a5688;
}
</style>
