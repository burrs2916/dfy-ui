import request from '@/config/axios'

/**
 * 主动网络扫描请求参数
 */
export interface ActiveScanNetworkReqVO {
  /** IP地址范围 */
  // ipRange: string
  /** 端口范围 */
  portRange: string
  /** 扫描协议 */
  protocols: string[]
  /** 超时时间(秒) */
  timeout: number
}

/**
 * 被动网络扫描请求参数
 */
export interface PassiveScanNetworkReqVO {
  /** 端口范围 */
  portRange: string
  /** 监听协议 */
  protocol: string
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
  scanNetwork(data: ActiveScanNetworkReqVO) {
    return request.post({
      url: '/iot/device/discovery/scan',
      data
    })
  },


  
  /**
   * 被动扫描网络设备
   * @param data 扫描参数
   * @returns 扫描结果
   */
  passiveScanNetwork(data: PassiveScanNetworkReqVO) {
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
  },

  /**
   * 停止被动扫描
   * @param data 停止扫描参数
   * @returns 停止结果
   */
  stopPassiveScan(data: { listenerId: string | null }) {
    return request.post({
      url: '/iot/device/discovery/stop-passive-scan',
      data
    })
  }
}