import request from '@/config/axios'

/**
 * 网络扫描请求参数
 */
export interface ScanNetworkReqVO {
  /** IP地址范围 */
  ipRange: string
  /** 端口范围 */
  portRange: string
  /** 扫描协议 */
  protocols: string[]
  /** 超时时间(秒) */
  timeout: number
}

/**
 * 协议检测请求参数
 */
export interface DetectProtocolReqVO {
  /** 设备地址 */
  address: string
  /** 设备端口 */
  port: number
}

/**
 * 连接测试请求参数
 */
export interface TestConnectionReqVO {
  /** IP地址 */
  ip: string
  /** 端口 */
  port: number
  /** 协议 */
  protocol: string
}

/**
 * 发现的设备信息
 */
export interface DiscoveredDeviceVO {
  /** IP地址 */
  ip: string
  /** 端口 */
  port: number
  /** 协议 */
  protocol?: string
  /** 设备类型 */
  deviceType?: string
  /** 状态 */
  status?: string
  /** MAC地址 */
  macAddress?: string
  /** 序列号 */
  serialNumber?: string
  /** 制造商 */
  manufacturer?: string
  /** 固件版本 */
  firmwareVersion?: string
}

/**
 * 协议检测结果
 */
export interface ProtocolDetectionResultVO {
  /** 协议 */
  protocol: string
  /** 设备类型 */
  deviceType: string
  /** MAC地址 */
  macAddress?: string
  /** 序列号 */
  serialNumber?: string
  /** 固件版本 */
  firmwareVersion?: string
  /** 制造商 */
  manufacturer?: string
}

/**
 * 设备发现 API
 */
export const DeviceDiscoveryApi = {
  /**
   * 扫描网络设备
   * @param data 扫描参数
   * @returns 扫描结果
   */
  scanNetwork(data: ScanNetworkReqVO) {
    return request.post({
      url: '/iot/device/discovery/scan',
      data
    })
  },

  /**
   * 启动被动监听
   * @param data 监听参数
   * @returns 监听结果
   */
  startPassiveListener(data: {
    port: number
    protocol: number | string
    timeout: number
  }) {
    return request.post({
      url: '/iot/device/discovery/start-passive-listener',
      data
    })
  },

  /**
   * 停止被动监听
   * @param data 监听参数
   * @returns 操作结果
   */
  stopPassiveListener(data: {
    port: number
  }) {
    return request.post({
      url: '/iot/device/discovery/stop-passive-listener',
      data
    })
  },

  /**
   * 获取被动发现的设备
   * @param data 查询参数
   * @returns 设备列表
   */
  getPassiveDevices(data: {
    port: number
  }) {
    return request.get({
      url: '/iot/device/discovery/passive-devices',
      params: data
    })
  },
  
  /**
   * 被动扫描网络设备
   * @param data 扫描参数
   * @returns 扫描结果
   */
  passiveScanNetwork(data: ScanNetworkReqVO) {
    return request.post({
      url: '/iot/device/discovery/passive-scan',
      data
    })
  },
  /**
   * 检测设备协议
   * @param data 协议检测参数
   * @returns 协议检测结果
   */
  detectProtocol(data: DetectProtocolReqVO) {
    // console.log(data);
    return request.post({
      url: '/iot/device/discovery/detect-protocol',
      data
    })
  },

  

  /**
   * 测试设备连接
   * @param data 连接测试参数
   * @returns 连接测试结果
   */
  testConnection(data: TestConnectionReqVO) {
    return request.post({
      url: '/iot/device/discovery/test-connection',
      data
    })
  }
}