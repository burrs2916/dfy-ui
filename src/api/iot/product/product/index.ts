import request from '@/config/axios'

export interface ProductVO {
  id: number
  name: string
  companyName: string
  productKey: string
  productCode: number
  categoryId: number
  categoryName?: string
  icon: string
  picUrl: string
  description: string
  status: number
  deviceType: number
  protocolType: number
  instanceCode: string
  productTags: string
  deviceCount: number
  onlineCount: number
  offlineCount: number
  createTime: Date
  updateTime: Date
}

export const ProductApi = {
  getProductPage: async (params: any) => {
    return await request.get({ url: `/iot/product/page`, params })
  },

  getProduct: async (id: number) => {
    return await request.get({ url: `/iot/product/get?id=` + id })
  },

  createProduct: async (data: ProductVO) => {
    return await request.post({ url: `/iot/product/create`, data })
  },

  updateProduct: async (data: ProductVO) => {
    return await request.put({ url: `/iot/product/update`, data })
  },

  deleteProduct: async (id: number) => {
    return await request.delete({ url: `/iot/product/delete?id=` + id })
  },

  exportProduct: async (params) => {
    return await request.download({ url: `/iot/product/export-excel`, params })
  },

  updateProductStatus: async (id: number, status: number) => {
    return await request.put({ url: `/iot/product/update-status?id=` + id + `&status=` + status })
  },

  getSimpleProductList() {
    return request.get({ url: '/iot/product/simple-list' })
  },

  getCategoryProductCounts() {
    return request.get({ url: '/iot/product/category-counts' })
  },

  uploadProductImage: async (data: FormData) => {
    return await request.upload({ url: `/iot/product/upload`, data })
  }
}
