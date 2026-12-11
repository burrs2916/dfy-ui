import request from '@/utils/request'

/**
 * 设备模板 API
 */
export const DeviceTemplateApi = {
  /**
   * 获取设备模板列表
   * @returns 设备模板列表
   */
  getTemplateList() {
    return request.get({
      url: '/iot/device/template/list'
    })
  },

  /**
   * 获取设备模板详情
   * @param id 模板ID
   * @returns 设备模板详情
   */
  getTemplate(id: number) {
    return request.get({
      url: `/iot/device/template/get?id=${id}`
    })
  },

  /**
   * 创建设备模板
   * @param data 模板数据
   * @returns 创建结果
   */
  createTemplate(data: any) {
    return request.post({
      url: '/iot/device/template/create',
      data
    })
  },

  /**
   * 更新设备模板
   * @param data 模板数据
   * @returns 更新结果
   */
  updateTemplate(data: any) {
    return request.put({
      url: '/iot/device/template/update',
      data
    })
  },

  /**
   * 删除设备模板
   * @param id 模板ID
   * @returns 删除结果
   */
  deleteTemplate(id: number) {
    return request.delete({
      url: `/iot/device/template/delete?id=${id}`
    })
  }
}