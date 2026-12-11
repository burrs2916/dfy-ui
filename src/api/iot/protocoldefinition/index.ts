import request from '@/config/axios'

// 协议定义 VO
export interface ProtocolDefinitionVO {
  id: number // 协议定义ID
  code: string // 协议唯一标识，如 tcp/mqtt/http
  name: string // 协议名称
  categoryCode: string // 所属协议分类CODE
  enabled: boolean // 是否在系统中启用（系统级）
  visible: boolean // 是否对前端可见
  configurable: boolean // 是否允许配置参数
  defaultPort: number // 默认监听端口（可为空）
  defaultConfig: string // 默认协议配置模板（JSON）
  transportType: string // 传输类型：tcp/udp/http/ws
  description: string // 协议描述
  createTime: Date // 创建时间
}

// 协议定义 API
export const ProtocolDefinitionApi = {
  // 查询协议定义分页
  getProtocolDefinitionPage: async (params: any) => {
    return await request.get({ url: `/iot/protocol-definition/page`, params })
  },

  // 查询协议定义详情
  getProtocolDefinition: async (id: number) => {
    return await request.get({ url: `/iot/protocol-definition/get?id=` + id })
  },

  // 新增协议定义
  createProtocolDefinition: async (data: ProtocolDefinitionVO) => {
    return await request.post({ url: `/iot/protocol-definition/create`, data })
  },

  // 修改协议定义
  updateProtocolDefinition: async (data: ProtocolDefinitionVO) => {
    return await request.put({ url: `/iot/protocol-definition/update`, data })
  },

  // 删除协议定义
  deleteProtocolDefinition: async (id: number) => {
    return await request.delete({ url: `/iot/protocol-definition/delete?id=` + id })
  },

  // 导出协议定义 Excel
  exportProtocolDefinition: async (params) => {
    return await request.download({ url: `/iot/protocol-definition/export-excel`, params })
  }
}