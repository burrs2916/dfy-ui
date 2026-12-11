import { ref } from 'vue'
import { DeviceDiscoveryApi } from '@/api/iot/device/discovery'
import { generateMockPassiveDevices } from '@/utils/PassiveScanUtils'
import { useMessage } from '@/hooks/web/useMessage'

const message = useMessage()

// 被动扫描状态
export const passiveScanning = ref(false)
export const passiveDevices = ref([])
export const passiveScanRuntime = ref('00:00:00')
export const passiveScanStartTime = ref(0)
export const passiveRuntimeInterval = ref(null)

// 监听访问地址
export const listenAddress = ref('')

// 获取协议标签
export const getProtocolLabel = (protocolValue) => {
  // 这里应该根据实际的字典值进行转换
  const protocolMap = {
    'TCP': 'TCP',
    'MQTT': 'MQTT',
    'HTTP': 'HTTP',
    'COAP': 'CoAP',
    'MODBUS': 'Modbus',
    1: 'TCP',
    2: 'MQTT',
    3: 'HTTP',
    4: 'CoAP',
    5: 'Modbus'
  }
  return protocolMap[protocolValue] || protocolValue
}

// 开始被动扫描
export const startPassiveListener = async (passiveScanForm) => {
  // 生成唯一监听器ID
  const listenerId = 'listener_' + Date.now() + '_' + Math.floor(Math.random() * 10000);
  if (!passiveScanForm.port) {
    message.warning('请输入监听端口')
    return false
  }
  
  try {
    passiveScanning.value = true
    passiveScanStartTime.value = Date.now()
    passiveDevices.value = [] // 清空之前的设备列表
    
    // 获取协议名称用于显示
    const protocolName = getProtocolLabel(passiveScanForm.protocol)
    
    // 调用后端API启动监听服务
    const listenRequest = {
      port: passiveScanForm.port,
      protocol: passiveScanForm.protocol,
      timeout: passiveScanForm.timeout // 传递超时时间（分钟）
    }
    
    try {
      // 实际调用API启动监听
      const result = await DeviceDiscoveryApi.startPassiveListener(listenRequest)
      
      if (result && result.success) {
        // 设置监听地址
        listenAddress.value = result.listenAddress || `${protocolName.toLowerCase()}://0.0.0.0:${passiveScanForm.port}`
        
        // 启动运行时间计时器
        passiveRuntimeInterval.value = setInterval(() => {
          const elapsed = Math.floor((Date.now() - passiveScanStartTime.value) / 1000)
          const hours = Math.floor(elapsed / 3600).toString().padStart(2, '0')
          const minutes = Math.floor((elapsed % 3600) / 60).toString().padStart(2, '0')
          const seconds = (elapsed % 60).toString().padStart(2, '0')
          passiveScanRuntime.value = `${hours}:${minutes}:${seconds}`
          

        }, 1000)
        
        message.success('被动扫描已启动，等待设备连接...')
        
        // 被动扫描结果将由后端主动推送，无需轮询检查
        message.success('被动扫描已启动，等待设备连接...')
        
        // 启动超时检查定时器
        const timeoutCheck = setInterval(() => {
          if (!passiveScanning.value) {
            clearInterval(timeoutCheck)
            return
          }
          
          const elapsed = Math.floor((Date.now() - passiveScanStartTime.value) / 1000)
          // 检查是否超时
          if (passiveScanForm.timeout > 0 && elapsed >= passiveScanForm.timeout * 60) {
            stopPassiveScan(passiveScanForm.port)
            message.info(`被动扫描已达到设定的 ${passiveScanForm.timeout} 分钟超时时间，已自动停止`)
            clearInterval(timeoutCheck)
          }
        }, 1000)
        
        return {
          success: true,
          message: '被动扫描已启动',
          listenerId: listenerId
        }
      } else {
        message.error('启动被动扫描失败: ' + (result?.message || '未知错误'))
        passiveScanning.value = false
        return false
      }
    } catch (error) {
      console.error('启动被动扫描失败:', error)
      message.error('启动被动扫描失败: ' + (error.message || '未知错误'))
      
      // 模拟监听地址和设备连接（仅用于前端演示）
      listenAddress.value = `${protocolName.toLowerCase()}://192.168.1.100:${passiveScanForm.port}`
      
      // 启动运行时间计时器
      passiveRuntimeInterval.value = setInterval(() => {
        const elapsed = Math.floor((Date.now() - passiveScanStartTime.value) / 1000)
        const hours = Math.floor(elapsed / 3600).toString().padStart(2, '0')
        const minutes = Math.floor((elapsed % 3600) / 60).toString().padStart(2, '0')
        const seconds = (elapsed % 60).toString().padStart(2, '0')
        passiveScanRuntime.value = `${hours}:${minutes}:${seconds}`
      }, 1000)
      
      message.success('被动扫描已启动（模拟模式），等待设备连接...')
      
      // 使用PassiveScanUtils生成的模拟设备数据
      setTimeout(() => {
        if (passiveScanning.value) {
          // 根据选择的协议类型生成对应的模拟设备
          const mockDevices = generateMockPassiveDevices(3, passiveScanForm.protocol, passiveScanForm.port)
          passiveDevices.value = [...mockDevices]
        }
      }, 2000)
      
      // 每隔一段时间添加新设备
      const discoveryInterval = setInterval(() => {
        if (!passiveScanning.value) {
          clearInterval(discoveryInterval)
          return
        }
        
        // 随机决定是否添加新设备
        if (Math.random() > 0.7) {
          const newDevices = generateMockPassiveDevices(1, passiveScanForm.protocol, passiveScanForm.port)
          if (newDevices && newDevices.length > 0) {
            passiveDevices.value = [...passiveDevices.value, ...newDevices]
          }
        }
      }, 5000)
      
      return true
    }
  } catch (error) {
    console.error('启动被动扫描失败:', error)
    message.error('启动被动扫描失败: ' + (error.message || '未知错误'))
    passiveScanning.value = false
    return false
  }
}

// 停止被动扫描
export const stopPassiveListener = async (listenerId?: string): Promise<void> => {
  if (!passiveScanning.value) return
  
  try {
    // 调用后端API停止监听
    if (listenerId) {
      await DeviceDiscoveryApi.stopPassiveListener({
        listenerId: listenerId
      })
    } else {
      // 如果没有提供listenerId，使用默认逻辑
      await DeviceDiscoveryApi.stopPassiveListener({})
    }
  } catch (error) {
    console.error('停止被动扫描失败:', error)
    // 即使API调用失败，也要更新前端状态
  } finally {
    passiveScanning.value = false
    // 清除所有相关的计时器
    if (passiveRuntimeInterval.value) {
      clearInterval(passiveRuntimeInterval.value)
      passiveRuntimeInterval.value = null
    }
    message.info('被动扫描已停止')
  }
}