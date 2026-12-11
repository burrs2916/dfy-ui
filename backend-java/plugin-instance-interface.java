package com.diandian.iot.plugin.model;

import com.diandian.iot.plugin.netty.NettyServer;

/**
 * 插件实例接口
 * 表示一个插件的运行实例
 */
public interface PluginInstance {
    /**
     * 获取实例ID
     * @return 实例ID
     */
    Long getId();

    /**
     * 获取实例名称
     * @return 实例名称
     */
    String getName();

    /**
     * 获取插件ID
     * @return 插件ID
     */
    Long getPluginId();

    /**
     * 获取实例状态
     * @return 实例状态
     */
    Status getStatus();

    /**
     * 启动实例
     * @param server Netty服务器
     */
    void start(NettyServer server);

    /**
     * 停止实例
     */
    void stop();

    /**
     * 实例状态枚举
     */
    enum Status {
        STOPPED(0), // 已停止
        RUNNING(1); // 运行中

        private final int value;

        Status(int value) {
            this.value = value;
        }

        public int getValue() {
            return value;
        }

        public static Status fromValue(int value) {
            for (Status status : Status.values()) {
                if (status.getValue() == value) {
                    return status;
                }
            }
            return STOPPED; // 默认为停止状态
        }
    }
}
