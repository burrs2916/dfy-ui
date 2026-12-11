package com.diandian.iot.plugin.core;

import com.diandian.iot.plugin.model.PluginConfig;
import com.diandian.iot.plugin.model.PluginInfo;
import com.diandian.iot.plugin.model.PluginInstance;

/**
 * 插件接口
 * 所有插件必须实现此接口
 */
public interface Plugin {
    /**
     * 初始化插件
     * @param config 插件配置
     */
    void init(PluginConfig config);

    /**
     * 获取插件信息
     * @return 插件信息
     */
    PluginInfo getInfo();

    /**
     * 创建插件实例
     * @param instanceId 实例ID
     * @param config 实例配置JSON字符串
     * @return 插件实例
     */
    PluginInstance createInstance(Long instanceId, String config);
}
