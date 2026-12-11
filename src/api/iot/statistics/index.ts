import request from '@/config/axios'

/** IoT 统计数据类型 */
export interface IotStatisticsSummaryRespVO {
  productCategoryCount: number
  productCount: number
  deviceCount: number
  deviceMessageCount: number
  productCategoryTodayCount: number
  productTodayCount: number
  deviceTodayCount: number
  deviceMessageTodayCount: number
  deviceOnlineCount: number
  deviceOfflineCount: number
  deviceInactiveCount: number
  productCategoryDeviceCounts: Record<string, number>
}

/**
 * IoT 设备消息上下行统计 Response VO
 *
 * 与后端 GET /iot/statistics/get-log-summary 契约严格对齐：
 * upstreamCounts / downstreamCounts 均为单键对象数组，
 * 每个元素形如 { 时间戳毫秒: 数量 }，按时间升序、空桶补 0。
 */
export interface IotStatisticsLogSummaryRespVO {
  upstreamCounts: Record<number, number>[]
  downstreamCounts: Record<number, number>[]
}

// IoT 数据统计 API
export const ProductCategoryApi = {
  // 查询基础的数据统计
  getIotStatisticsSummary: async () => {
    return await request.get<IotStatisticsSummaryRespVO>({
      url: `/iot/statistics/get-summary`
    })
  },

  // 查询设备上下行消息的数据统计（按时间分桶，参数为空毫秒时间戳）
  getIotStatisticsLogSummary: async (params: { startTime: number; endTime: number }) => {
    return await request.get<IotStatisticsLogSummaryRespVO>({
      url: `/iot/statistics/get-log-summary`,
      params
    })
  }
}
