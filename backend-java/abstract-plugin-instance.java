package com.diandian.iot.plugin.model;

import com.diandian.iot.plugin.netty.NettyServer;

/**
 * 抽象插件实例实现
 * 提供插件实例的基本功能
 */
public abstract class AbstractPluginInstance implements PluginInstance {
    private final Long id;
    private final String name;
    private final Long pluginId;
    private final String config;
    private Status status = Status.STOPPED;

    /**
     * 构造函数
     * @param id 实例ID
     * @param name 实例名称
     * @param pluginId 插件ID
     * @param config 配置JSON字符串
     */
    public AbstractPluginInstance(Long id, String name, Long pluginId, String config) {
        this.id = id;
        this.name = name;
        this.pluginId = pluginId;
        this.config = config;
    }

    @Override
    public Long getId() {
        return id;
    }

    @Override
    public String getName() {
        return name;
    }

    @Override
    public Long getPluginId() {
        return pluginId;
    }

    @Override
    public Status getStatus() {
        return status;
    }

    /**
     * 设置实例状态
     * @param status 新状态
     */
    protected void setStatus(Status status) {
        this.status = status;
    }

    /**
     * 获取配置
     * @return 配置JSON字符串
     */
    protected String getConfig() {
        return config;
    }

    /**
     * 启动实例
     * 子类需要实现此方法的具体逻辑
     * @param server Netty服务器
     */
    @Override
    public abstract void start(NettyServer server);

    /**
     * 停止实例
     * 子类需要实现此方法的具体逻辑
     */
    @Override
    public abstract void stop();
}
