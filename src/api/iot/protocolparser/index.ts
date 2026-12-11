import request from '@/config/axios'

// 协议解析器配置表 - 支持动态协议解析 VO
export interface ProtocolParserVO {
  id: number // 协议解析ID
  creator: string // 创建者
  updater: string // 更新者
  createTime: Date // 创建时间
  updateTime: Date // 更新时间
  deleted: boolean // 是否删除
  tenantId: number // 租户ID(0=平台级)
  parserCode: string // 解析器编码
  parserName: string // 解析器名称
  description: string // 描述
  frameDetection: string // 帧识别方式: header_trailer/header_length/fixed_length/delimiter/json/custom
  headerHex: string // 包头字节(HEX): FFFF/AABBCCDD
  headerLength: number // 包头字节数
  trailerHex: string // 包尾字节(HEX): FA/0A
  lengthFieldOffset: number // 长度字段偏移量
  lengthFieldLength: number // 长度字段字节数
  byteOrder: string // 字节序: big/little
  fieldSchema: Record<string, any> // 字段解析规则JSON
  commandMapping: Record<string, any> // 命令码映射JSON
  isActive: boolean // 是否启用
  fixedDataLength: number // 固定数据长度（fixed_length模式）
  delimiter: string // 分隔符（delimiter模式）
  jsonCommandField: string // JSON命令字段名（json模式）
  jsonDataField: string // JSON数据字段名（json模式）
  customParserClass: string // 自定义解析器类名（custom模式）
  customConfig: string // 自定义配置JSON（custom模式）
}

// 协议解析器配置表 - 支持动态协议解析 API
export const ProtocolParserApi = {
  // 查询协议解析器配置表 - 支持动态协议解析分页
  getProtocolParserPage: async (params: any) => {
    return await request.get({ url: `/iot/protocol-parser/page`, params })
  },

  // 查询所有启用的协议解析器配置表
  getEnabledProtocolParsers: async () => {
    return await request.get({ url: `/iot/protocol-parser/list` })
  },

  // 查询协议解析器配置表 - 支持动态协议解析详情
  getProtocolParser: async (id: number) => {
    return await request.get({ url: `/iot/protocol-parser/get?id=` + id })
  },

  // 新增协议解析器配置表 - 支持动态协议解析
  createProtocolParser: async (data: ProtocolParserVO) => {
    return await request.post({ url: `/iot/protocol-parser/create`, data })
  },

  // 修改协议解析器配置表 - 支持动态协议解析
  updateProtocolParser: async (data: ProtocolParserVO) => {
    return await request.put({ url: `/iot/protocol-parser/update`, data })
  },

  // 删除协议解析器配置表 - 支持动态协议解析
  deleteProtocolParser: async (id: number) => {
    return await request.delete({ url: `/iot/protocol-parser/delete?id=` + id })
  },

  // 导出协议解析器配置表 - 支持动态协议解析 Excel
  exportProtocolParser: async (params) => {
    return await request.download({ url: `/iot/protocol-parser/export-excel`, params })
  }
}
