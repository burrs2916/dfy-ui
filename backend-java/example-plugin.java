package com.diandian.iot.plugin.example;

import com.diandian.iot.plugin.core.Plugin;
import com.diandian.iot.plugin.model.AbstractPluginInstance;
import com.diandian.iot.plugin.model.PluginConfig;
import com.diandian.iot.plugin.model.PluginInfo;
import com.diandian.iot.plugin.model.PluginInstance;
import com.diandian.iot.plugin.netty.NettyServer;
import com.fasterxml.jackson.databind.ObjectMapper;
import io.netty.channel.ChannelHandler;
import io.netty.channel.ChannelHandlerContext;
import io.netty.channel.SimpleChannelInboundHandler;
import io.netty.handler.codec.mqtt.MqttMessage;
import io.netty.handler.codec.mqtt.MqttPublishMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;

/**
 * 示例插件实现
 * 实现一个简单的数据采集和处理插件
 */
public class DataCollectorPlugin implements Plugin {
    private static final Logger logger = LoggerFactory.getLogger(DataCollectorPlugin.class);
    private final ObjectMapper objectMapper = new ObjectMapper();

    private PluginConfig config;
    private PluginInfo info;

    @Override
    public void init(PluginConfig config) {
        this.config = config;

        // 创建插件信息
        this.info = new PluginInfo();
        this.info.setId(config.getId());
        this.info.setName(config.getName());
        this.info.setDescription(config.getDescription());
        this.info.setVersion(config.getVersion());
    }

    @Override
    public PluginInfo getInfo() {
        return info;
    }

    @Override
    public PluginInstance createInstance(Long instanceId, String config) {
        try {
            // 解析配置
            InstanceConfig instanceConfig = objectMapper.readValue(config, InstanceConfig.class);

            // 创建并返回实例
            return new DataCollectorInstance(instanceId, instanceConfig.getName(), 
                    this.config.getId(), config, instanceConfig);
        } catch (Exception e) {
            logger.error("Failed to create instance", e);
            throw new RuntimeException("Failed to create instance: " + e.getMessage(), e);
        }
    }

    /**
     * 数据采集插件实例
     */
    private static class DataCollectorInstance extends AbstractPluginInstance {
        private final InstanceConfig config;
        private final Map<String, DeviceData> deviceDataMap = new ConcurrentHashMap<>();
        private final ScheduledExecutorService scheduler = Executors.newSingleThreadScheduledExecutor();
        private MqttHandler mqttHandler;
        private boolean running = false;

        public DataCollectorInstance(Long id, String name, Long pluginId, String configJson, InstanceConfig config) {
            super(id, name, pluginId, configJson);
            this.config = config;
            this.mqttHandler = new MqttHandler(this);
        }

        @Override
        public void start(NettyServer server) {
            if (running) return;

            // 注册MQTT处理器
            server.registerProtocolHandler("mqtt", mqttHandler);

            // 启动定时任务
            if (config.getDataProcessingInterval() > 0) {
                scheduler.scheduleAtFixedRate(
                        this::processData,
                        config.getDataProcessingInterval(),
                        config.getDataProcessingInterval(),
                        TimeUnit.SECONDS
                );
            }

            running = true;
            setStatus(Status.RUNNING);
            logger.info("DataCollector instance started: {}", getId());
        }

        @Override
        public void stop() {
            if (!running) return;

            // 关闭定时任务
            scheduler.shutdown();

            running = false;
            setStatus(Status.STOPPED);
            logger.info("DataCollector instance stopped: {}", getId());
        }

        /**
         * 添加设备数据
         * @param deviceId 设备ID
         * @param data 数据
         */
        public void addDeviceData(String deviceId, String data) {
            DeviceData deviceData = deviceDataMap.computeIfAbsent(deviceId, k -> new DeviceData(deviceId));
            deviceData.addDataPoint(data);
            logger.info("Received data from device {}: {}", deviceId, data);
        }

        /**
         * 处理数据
         * 此方法按配置的间隔定期执行
         */
        private void processData() {
            logger.info("Processing data for {} devices", deviceDataMap.size());

            // 这里可以实现数据处理逻辑，如聚合、过滤、转换等
            for (DeviceData deviceData : deviceDataMap.values()) {
                try {
                    int count = deviceData.getDataPoints().size();
                    logger.info("Device {} has {} data points", deviceData.getDeviceId(), count);

                    // 示例：清理过旧的数据
                    deviceData.cleanOldData(config.getDataRetentionHours());
                } catch (Exception e) {
                    logger.error("Error processing data for device " + deviceData.getDeviceId(), e);
                }
            }
        }
    }

    /**
     * MQTT消息处理器
     */
    private static class MqttHandler extends SimpleChannelInboundHandler<MqttMessage> {
        private final DataCollectorInstance instance;

        public MqttHandler(DataCollectorInstance instance) {
            this.instance = instance;
        }

        @Override
        protected void channelRead0(ChannelHandlerContext ctx, MqttMessage msg) {
            // 处理MQTT消息
            if (msg instanceof MqttPublishMessage) {
                MqttPublishMessage publishMessage = (MqttPublishMessage) msg;
                String topic = publishMessage.variableHeader().topicName();

                // 解析主题，获取设备ID
                // 假设主题格式为: devices/{deviceId}/data
                if (topic.startsWith("devices/") && topic.endsWith("/data")) {
                    String deviceId = topic.substring(8, topic.length() - 5);

                    // 读取消息内容
                    byte[] payload = new byte[publishMessage.payload().readableBytes()];
                    publishMessage.payload().readBytes(payload);
                    String data = new String(payload);

                    // 添加设备数据
                    instance.addDeviceData(deviceId, data);
                }
            }
        }

        @Override
        public void exceptionCaught(ChannelHandlerContext ctx, Throwable cause) {
            logger.error("Exception in MQTT handler", cause);
        }
    }

    /**
     * 实例配置
     */
    private static class InstanceConfig {
        private String name;
        private int dataProcessingInterval = 60; // 数据处理间隔，单位：秒
        private int dataRetentionHours = 24; // 数据保留时间，单位：小时

        // Getters and setters
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }

        public int getDataProcessingInterval() { return dataProcessingInterval; }
        public void setDataProcessingInterval(int dataProcessingInterval) { 
            this.dataProcessingInterval = dataProcessingInterval; 
        }

        public int getDataRetentionHours() { return dataRetentionHours; }
        public void setDataRetentionHours(int dataRetentionHours) { 
            this.dataRetentionHours = dataRetentionHours; 
        }
    }

    /**
     * 设备数据
     */
    private static class DeviceData {
        private final String deviceId;
        private final Map<Long, String> dataPoints = new ConcurrentHashMap<>();

        public DeviceData(String deviceId) {
            this.deviceId = deviceId;
        }

        public String getDeviceId() { 
            return deviceId; 
        }

        public Map<Long, String> getDataPoints() { 
            return dataPoints; 
        }

        public void addDataPoint(String data) {
            dataPoints.put(System.currentTimeMillis(), data);
        }

        public void cleanOldData(int retentionHours) {
            long cutoffTime = System.currentTimeMillis() - (retentionHours * 3600000L);
            dataPoints.entrySet().removeIf(entry -> entry.getKey() < cutoffTime);
        }
    }
}
