import request from '@/config/axios'

/** 协议解析器配置表 VO */
export interface ProtocolParserVO {
  id: number
  parserCode: string
  parserName: string
  description: string
  frameDetection: string
  headerHex: string
  headerLength: number
  trailerHex: string
  lengthFieldOffset: number
  lengthFieldLength: number
  byteOrder: string
  fieldSchema: Record<string, any>
  commandMapping: Record<string, any>
  isActive: boolean
  fixedDataLength: number
  delimiter: string
  jsonCommandField: string
  jsonDataField: string
  customParserClass: string
  customConfig: string
}

/** 协议运行实例表 - 支持平台级和租户级实例，具备并发控制和端口冲突防护 VO */
export interface ProtocolInstanceVO {
  id: number
  role: string // 通信角色：SERVER / CLIENT / INTERNAL
  protocolCode: string
  parserCode: string // 协议解析器编码
  parser?: ProtocolParserVO // 协议解析器信息
  protocolDefinitionId: number
  instanceCode: string
  instanceName: string
  instanceScope: string
  desiredState: string
  runtimeState: string
  controlVersion: number
  host: string
  port: number
  config: Record<string, any>
  runtimeId: string
  lastHeartbeat: Date
  lastError: string
  errorCount: number
  nodeId: string
  enabled: boolean
  visible: boolean
  createTime: Date
  // 添加loading属性，用于在界面上显示加载状态
  loading?: boolean
}

// 协议运行实例表 - 支持平台级和租户级实例，具备并发控制和端口冲突防护 API
export const ProtocolInstanceApi = {
  // 查询协议运行实例表 - 支持平台级和租户级实例，具备并发控制和端口冲突防护分页
  getProtocolInstancePage: async (params: any) => {
    return await request.get({ url: `/iot/protocol-instance/page`, params })
  },

  // 查询协议运行实例表 - 支持平台级和租户级实例，具备并发控制和端口冲突防护详情
  getProtocolInstance: async (id: number) => {
    return await request.get({ url: `/iot/protocol-instance/get?id=` + id })
  },

  // 新增协议运行实例表 - 支持平台级和租户级实例，具备并发控制和端口冲突防护
  createProtocolInstance: async (data: ProtocolInstanceVO) => {
    return await request.post({ url: `/iot/protocol-instance/create`, data })
  },

  // 修改协议运行实例表 - 支持平台级和租户级实例，具备并发控制和端口冲突防护
  updateProtocolInstance: async (data: ProtocolInstanceVO) => {
    return await request.put({ url: `/iot/protocol-instance/update`, data })
  },

  // 删除协议运行实例表 - 支持平台级和租户级实例，具备并发控制和端口冲突防护
  deleteProtocolInstance: async (id: number) => {
    return await request.delete({ url: `/iot/protocol-instance/delete?id=` + id })
  },

  // 导出协议运行实例表 - 支持平台级和租户级实例，具备并发控制和端口冲突防护 Excel
  exportProtocolInstance: async (params) => {
    return await request.download({ url: `/iot/protocol-instance/export-excel`, params })
  },

  /** 更新协议实例的启用状态 */
  updateProtocolInstanceEnabled: (id: number, enabled: boolean) => {
    return request.put({
      url: `/iot/protocol-instance/enabled`,
      data: {
        id,
        enabled
      }
    })
  },

  // 查询协议运行实例列表（全量，不分页）
  getProtocolInstanceList: async () => {
    return await request.get({ url: `/iot/protocol-instance/list` })
  }
}
