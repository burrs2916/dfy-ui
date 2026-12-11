import request from '@/config/axios'

export interface DeviceVO {
  id: number
  deviceKey: string
  deviceId: string
  originalDeviceId: string
  parentDeviceId: string
  serialNumber: string
  nickname: string
  deviceGroupId: number
  productCode: number
  parentProductCode: number
  nodeId: string
  protocolInstanceCode: string
  connectionId: string
  state: number
  onlineTime: Date
  offlineTime: Date
  lastHeartbeat: Date
  ip: string
  macAddress: string
  latitude: number
  longitude: number
  altitude: number
  areaId: number
  address: string
  deviceTags: string
  config: string
  extraData: string
  deviceType: string
  deviceCategory: string
  status: string
  faultReason: string
  createTime: Date
  updateTime: Date
}

export interface DeviceDataVO {
  deviceId: number
  thinkModelFunctionId: number
  productCode: number
  deviceKey: string
  identifier: string
  name: string
  dataType: string
  updateTime: Date
  value: string
}

export interface DeviceHistoryDataVO {
  time: number
  data: string
}

export enum DeviceStateEnum {
  OFFLINE = 0,
  ONLINE = 1
}

export interface IotDeviceUpstreamReqVO {
  id: number
  type: string
  identifier: string
  data: any
}

export interface IotDeviceDownstreamReqVO {
  id: number
  type: string
  identifier: string
  data: any
}

export const DeviceApi = {
  getDevicePage: async (params: any) => {
    return await request.get({ url: `/iot/device/page`, params })
  },

  getDevice: async (id: number) => {
    return await request.get({ url: `/iot/device/get?id=` + id })
  },

  updateDevice: async (data: DeviceVO) => {
    return await request.put({ url: `/iot/device/update`, data })
  },

  updateDeviceGroup: async (data: { ids: number[]; groupId: number }) => {
    return await request.put({ url: `/iot/device/update-group`, data })
  },

  deleteDevice: async (id: number) => {
    return await request.delete({ url: `/iot/device/delete?id=` + id })
  },

  deleteDeviceList: async (ids: number[]) => {
    return await request.delete({ url: `/iot/device/delete-list`, params: { ids: ids.join(',') } })
  },

  exportDeviceExcel: async (params: any) => {
    return await request.download({ url: `/iot/device/export-excel`, params })
  },

  getDeviceCount: async (productCode: number) => {
    return await request.get({ url: `/iot/device/count?productCode=` + productCode })
  },

  getSimpleDeviceList: async (params?: any) => {
    return await request.get({ url: `/iot/device/simple-list`, params })
  },

  upstreamDevice: async (data: IotDeviceUpstreamReqVO) => {
    return await request.post({ url: `/iot/device/upstream`, data })
  },

  downstreamDevice: async (data: IotDeviceDownstreamReqVO) => {
    return await request.post({ url: `/iot/device/downstream`, data })
  },

  getLatestDeviceProperties: async (params: any) => {
    return await request.get({ url: `/iot/device/property/latest`, params })
  },

  getHistoryDevicePropertyPage: async (params: any) => {
    return await request.get({ url: `/iot/device/property/history-page`, params })
  },

  getDeviceLogPage: async (params: any) => {
    return await request.get({ url: `/iot/device/log/page`, params })
  },

  getProductDeviceCounts: async () => {
    return await request.get({ url: `/iot/device/product-counts` })
  }
}
