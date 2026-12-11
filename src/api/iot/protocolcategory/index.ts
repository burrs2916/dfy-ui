import request from '@/config/axios'

// 协议分类 VO
export interface ProtocolCategoryVO {
  id: number // 主键ID
  code: string // 分类标识（如transport/application/industrial）
  name: string // 分类名称
  description: string // 分类描述
  remark: string // 备注
  sort: number // 显示顺序（数值越小越靠前）
  visible: boolean // 是否对前端可见：1-是，0-否
  ext: string // 扩展字段（预留）
  createTime?: string // 创建时间
  updateTime?: string // 更新时间
}

// 协议分类 API
export const ProtocolCategoryApi = {
  // 查询协议分类分页
  getProtocolCategoryPage: async (params: any) => {
    return await request.get({ url: `/iot/protocol-category/page`, params })
  },

  // 查询协议分类详情
  getProtocolCategory: async (id: number) => {
    return await request.get({ url: `/iot/protocol-category/get?id=` + id })
  },

  // 新增协议分类
  createProtocolCategory: async (data: ProtocolCategoryVO) => {
    return await request.post({ url: `/iot/protocol-category/create`, data })
  },

  // 修改协议分类
  updateProtocolCategory: async (data: ProtocolCategoryVO) => {
    return await request.put({ url: `/iot/protocol-category/update`, data })
  },

  // 删除协议分类
  deleteProtocolCategory: async (id: number) => {
    return await request.delete({ url: `/iot/protocol-category/delete?id=` + id })
  },

  // 导出协议分类 Excel
  exportProtocolCategory: async (params) => {
    return await request.download({ url: `/iot/protocol-category/export-excel`, params })
  }
}