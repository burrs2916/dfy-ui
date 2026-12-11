import request from '@/config/axios'

// 节点信息 VO
export interface EdgeNodeVO {
  id: number // 主键
  nodeId: string // 节点ID
  nodeName: string // 节点名称
  online: boolean // 在线状态
  lastOnlineTime: Date // 最后上线时间
  latitude: number // 纬度
  lastOfflineTime: Date // 最后离线时间
  longitude: number // 经度
  altitude: number // 海拔（米）
  locationName: string // 位置名称
  address: string // 详细地址
  region: string // 区域（省市区）
  description: string // 描述
  remark: string // 备注
  createTime: Date // 创建时间
  updateTime: Date // 更新时间
}

// 节点信息 API
export const EdgeNodeApi = {
  // 查询节点信息分页
  getEdgeNodePage: async (params: any) => {
    return await request.get({ url: `/iot/edge-node/page`, params })
  },

  // 获取节点列表（下拉选择用）
  getEdgeNodeList: async () => {
    return await request.get({ url: `/iot/edge-node/list` })
  },

  // 查询节点信息详情
  getEdgeNode: async (id: number) => {
    return await request.get({ url: `/iot/edge-node/get?id=` + id })
  },

  // 刷新单个节点信息
  refreshEdgeNode: async (id: number) => {
    return await request.get({ url: `/iot/edge-node/get?id=` + id })
  },

  // 新增节点信息
  createEdgeNode: async (data: EdgeNodeVO) => {
    return await request.post({ url: `/iot/edge-node/create`, data })
  },

  // 修改节点信息
  updateEdgeNode: async (data: EdgeNodeVO) => {
    return await request.put({ url: `/iot/edge-node/update`, data })
  },

  // 删除节点信息
  deleteEdgeNode: async (id: number) => {
    return await request.delete({ url: `/iot/edge-node/delete?id=` + id })
  },

  // 导出节点信息 Excel
  exportEdgeNode: async (params) => {
    return await request.download({ url: `/iot/edge-node/export-excel`, params })
  }
}