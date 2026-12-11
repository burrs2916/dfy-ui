# 网络设备扫描组件

## 文件说明

### NetworkScanDialog.vue
主要的网络设备扫描对话框组件，包含三个功能标签页：
- IP段主动扫描：扫描指定IP范围和端口范围的设备
- 被动扫描：监听指定端口，等待设备连接
- 协议识别：识别指定IP和端口的设备协议

### PassiveScanUtils.ts
被动扫描功能的工具函数，主要包含：
- `generateMockPassiveDevices`：根据协议类型生成模拟设备数据
- `getProtocolLabel`：获取协议标签
- `getProtocolTagType`：获取协议标签类型
- `generateRandomMac`：生成随机MAC地址
- `generateRandomIp`：生成随机IP地址


被动扫描功能的示例组件，展示如何使用`PassiveScanUtils.ts`中的工具函数实现被动扫描功能。

## 被动扫描功能实现

被动扫描功能的核心是根据用户选择的协议类型生成对应的模拟设备数据。实现步骤如下：

1. 用户选择监听端口和协议类型
2. 点击"开始监听"按钮，启动被动扫描
3. 系统根据选择的协议类型生成对应的模拟设备数据
4. 显示发现的设备列表

### 协议类型与设备类型对应关系

不同协议类型对应不同的设备类型和制造商：

- TCP协议：网络摄像头、网络交换机、路由器、服务器等
- MQTT协议：智能传感器、物联网网关、智能控制器等
- HTTP协议：Web服务器、API网关、负载均衡器等
- CoAP协议：低功耗传感器、嵌入式设备、物联网终端等
- Modbus协议：PLC、工业控制器、电表、温控器等

## 使用方法

1. 在需要使用网络设备扫描功能的组件中导入`NetworkScanDialog.vue`组件
2. 通过ref获取组件实例，调用`open()`方法打开对话框
3. 在对话框中选择相应的功能标签页进行操作

示例代码：

```vue
<template>
  <div>
    <el-button @click="openScanDialog">扫描设备</el-button>
    <NetworkScanDialog ref="scanDialogRef" @success="handleSuccess" />
  </div>
</template>

<script setup>
import { ref } from 'vue'
import NetworkScanDialog from '@/views/iot/device/device/NetworkScanDialog.vue'

const scanDialogRef = ref(null)

const openScanDialog = () => {
  scanDialogRef.value.open()
}

const handleSuccess = () => {
  // 处理设备导入成功事件
}
</script>
```

## 后端API接口

网络设备扫描功能需要后端提供以下API接口：

1. 扫描网络设备：`/iot/device/discovery/scan`
2. 启动被动监听：`/iot/device/discovery/start-passive-listener`
3. 停止被动监听：`/iot/device/discovery/stop-passive-listener`
4. 获取被动发现的设备：`/iot/device/discovery/passive-devices`
5. 检测设备协议：`/iot/device/discovery/detect-protocol`
6. 测试设备连接：`/iot/device/discovery/test-connection`

这些接口的详细定义可以在`src/api/iot/device/discovery.ts`文件中找到。