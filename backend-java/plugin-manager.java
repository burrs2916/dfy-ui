package com.diandian.iot.plugin.core;

import com.diandian.iot.plugin.model.PluginConfig;
import com.diandian.iot.plugin.model.PluginInstance;
import com.diandian.iot.plugin.netty.NettyServer;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

import java.io.File;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * 插件管理核心类
 * 负责插件的加载、创建实例、启动和停止实例等
 */
@Component
public class PluginManager {
    private static final Logger logger = LoggerFactory.getLogger(PluginManager.class);

    // 插件映射表: 插件Key -> 插件实例
    private final Map<String, Plugin> plugins = new ConcurrentHashMap<>();

    // 插件实例映射表: 实例ID -> 插件实例
    private final Map<Long, PluginInstance> instances = new ConcurrentHashMap<>();

    // Netty服务器实例
    private final NettyServer nettyServer;

    public PluginManager(NettyServer nettyServer) {
        this.nettyServer = nettyServer;
    }

    /**
     * 加载插件
     * @param config 插件配置
     * @param jarFile 插件jar文件
     */
    public void loadPlugin(PluginConfig config, File jarFile) {
        try {
            // 创建自定义类加载器加载插件jar
            PluginClassLoader classLoader = new PluginClassLoader(jarFile);

            // 加载插件主类
            Plugin plugin = classLoader.loadPlugin(config.getPluginKey());

            // 初始化插件
            plugin.init(config);

            // 注册插件
            plugins.put(config.getPluginKey(), plugin);

            logger.info("Plugin loaded successfully: {}", config.getPluginKey());
        } catch (Exception e) {
            logger.error("Failed to load plugin: " + config.getPluginKey(), e);
            throw new RuntimeException("Failed to load plugin: " + config.getPluginKey(), e);
        }
    }

    /**
     * 创建插件实例
     * @param instanceId 实例ID
     * @param pluginKey 插件标识
     * @param config 实例配置
     * @return 插件实例
     */
    public PluginInstance createInstance(Long instanceId, String pluginKey, String config) {
        Plugin plugin = plugins.get(pluginKey);
        if (plugin == null) {
            throw new RuntimeException("Plugin not found: " + pluginKey);
        }

        // 创建插件实例
        PluginInstance instance = plugin.createInstance(instanceId, config);
        instances.put(instanceId, instance);
        logger.info("Plugin instance created: {}, pluginKey: {}", instanceId, pluginKey);
        return instance;
    }

    /**
     * 启动插件实例
     * @param instanceId 实例ID
     */
    public void startInstance(Long instanceId) {
        PluginInstance instance = instances.get(instanceId);
        if (instance == null) {
            throw new RuntimeException("Instance not found: " + instanceId);
        }

        // 启动实例
        instance.start(nettyServer);
        logger.info("Plugin instance started: {}", instanceId);
    }

    /**
     * 停止插件实例
     * @param instanceId 实例ID
     */
    public void stopInstance(Long instanceId) {
        PluginInstance instance = instances.get(instanceId);
        if (instance == null) {
            throw new RuntimeException("Instance not found: " + instanceId);
        }

        instance.stop();
        logger.info("Plugin instance stopped: {}", instanceId);
    }

    /**
     * 删除插件实例
     * @param instanceId 实例ID
     */
    public void deleteInstance(Long instanceId) {
        PluginInstance instance = instances.get(instanceId);
        if (instance == null) {
            return;
        }

        // 如果实例在运行，先停止
        if (instance.getStatus() == PluginInstance.Status.RUNNING) {
            instance.stop();
        }

        // 从实例映射表中移除
        instances.remove(instanceId);
        logger.info("Plugin instance deleted: {}", instanceId);
    }

    /**
     * 获取所有插件实例
     * @return 插件实例列表
     */
    public List<PluginInstance> getAllInstances() {
        return new ArrayList<>(instances.values());
    }

    /**
     * 根据插件ID获取插件实例列表
     * @param pluginId 插件ID
     * @return 插件实例列表
     */
    public List<PluginInstance> getInstancesByPluginId(Long pluginId) {
        List<PluginInstance> result = new ArrayList<>();
        for (PluginInstance instance : instances.values()) {
            if (instance.getPluginId().equals(pluginId)) {
                result.add(instance);
            }
        }
        return result;
    }
}
