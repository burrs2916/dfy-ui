/**
 * 被动扫描工具函数
 */

/**
 * 生成随机MAC地址
 * @returns 随机MAC地址字符串
 */
export const generateRandomMac = (): string => {
  const hexDigits = '0123456789ABCDEF'
  let mac = ''
  for (let i = 0; i < 6; i++) {
    const part = hexDigits[Math.floor(Math.random() * 16)] + hexDigits[Math.floor(Math.random() * 16)]
    mac += (i === 0 ? '' : ':') + part
  }
  return mac
}

/**
 * 生成随机IP地址
 * @returns 随机IP地址字符串
 */
export const generateRandomIp = (): string => {
  return `192.168.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`
}

/**
 * 根据协议类型生成模拟被动扫描设备
 * @param count 生成设备数量
 * @param protocolType 协议类型
 * @param port 端口号
 * @returns 模拟设备数组
 */
export const generateMockPassiveDevices = (count: number, protocolType: number | string, port: number): any[] => {
  const devices: any[] = []
  const protocolTypeInt = typeof protocolType === 'string' ? parseInt(protocolType) : protocolType
  
  // 根据协议类型定义设备类型和制造商
  let deviceTypes: string[] = []
  let manufacturers: string[] = []
  let protocolName = ''
  
  // 根据协议类型设置相应的设备类型和制造商
  switch (protocolTypeInt) {
    case 1: // TCP
      protocolName = 'TCP'
      deviceTypes = ['网络摄像头', '网络交换机', '路由器', '服务器']
      manufacturers = ['思科', '华为', '海康威视', '大华']
      break
    case 2: // MQTT
      protocolName = 'MQTT'
      deviceTypes = ['智能传感器', '物联网网关', '智能控制器', 'MQTT客户端']
      manufacturers = ['EMQ', 'HiveMQ', '阿里云', '腾讯云']
      break
    case 3: // HTTP
      protocolName = 'HTTP'
      deviceTypes = ['Web服务器', 'API网关', '负载均衡器', '代理服务器']
      manufacturers = ['Nginx', 'Apache', 'Microsoft', 'F5']
      break
    case 4: // CoAP
      protocolName = 'COAP'
      deviceTypes = ['低功耗传感器', '嵌入式设备', '物联网终端', '边缘节点']
      manufacturers = ['Nordic', 'TI', 'ST', 'Espressif']
      break
    case 5: // Modbus
      protocolName = 'MODBUS'
      deviceTypes = ['PLC', '工业控制器', '电表', '温控器']
      manufacturers = ['西门子', '施耐德', '三菱', 'ABB']
      break
    default:
      protocolName = 'TCP'
      deviceTypes = ['未知设备', '网络设备']
      manufacturers = ['未知厂商']
  }
  
  for (let i = 0; i < count; i++) {
    const ip = generateRandomIp()
    
    devices.push({
      ip,
      port,
      protocol: protocolName,
      deviceType: deviceTypes[Math.floor(Math.random() * deviceTypes.length)],
      manufacturer: manufacturers[Math.floor(Math.random() * manufacturers.length)],
      connectTime: new Date(Date.now() - i * 60000), // 每个设备连接时间间隔1分钟
      status: 'online',
      macAddress: generateRandomMac(),
      serialNumber: `SN${Date.now()}${i}`,
      firmwareVersion: `V${Math.floor(Math.random() * 3)}.${Math.floor(Math.random() * 10)}.${Math.floor(Math.random() * 100)}`,
      model: `${manufacturers[Math.floor(Math.random() * manufacturers.length)]}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`
    })
  }
  
  return devices
}

/**
 * 获取协议标签
 * @param protocolValue 协议值
 * @returns 协议标签
 */
export const getProtocolLabel = (protocolValue: number | string): string => {
  const protocolMap: Record<string | number, string> = {
    1: 'TCP',
    2: 'MQTT',
    3: 'HTTP',
    4: 'COAP',
    5: 'MODBUS'
  }
  return protocolMap[protocolValue] || 'TCP'
}

/**
 * 获取协议标签类型
 * @param protocol 协议名称
 * @returns 标签类型
 */
export const getProtocolTagType = (protocol: string): string => {
  const types: Record<string, string> = {
    'TCP': 'primary',
    'MQTT': 'success',
    'HTTP': 'warning',
    'MODBUS': 'danger',
    'COAP': 'info'
  }
  return types[protocol] || 'info'
}