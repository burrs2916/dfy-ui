package com.diandian.iot.plugin.netty;

import io.netty.bootstrap.ServerBootstrap;
import io.netty.channel.*;
import io.netty.channel.nio.NioEventLoopGroup;
import io.netty.channel.socket.SocketChannel;
import io.netty.channel.socket.nio.NioServerSocketChannel;
import io.netty.handler.codec.http.HttpObjectAggregator;
import io.netty.handler.codec.http.HttpServerCodec;
import io.netty.handler.codec.http.websocketx.WebSocketServerProtocolHandler;
import io.netty.handler.codec.mqtt.MqttDecoder;
import io.netty.handler.codec.mqtt.MqttEncoder;
import io.netty.handler.stream.ChunkedWriteHandler;
import io.netty.handler.timeout.IdleStateHandler;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.annotation.PostConstruct;
import javax.annotation.PreDestroy;
import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.TimeUnit;

/**
 * Netty服务器实现
 * 支持多种协议：MQTT、WebSocket等
 */
@Component
public class NettyServer {
    private static final Logger logger = LoggerFactory.getLogger(NettyServer.class);

    @Value("${netty.port:1883}")
    private int port;

    @Value("${netty.websocket.path:/ws}")
    private String websocketPath;

    @Value("${netty.websocket.port:8083}")
    private int websocketPort;

    private final EventLoopGroup bossGroup;
    private final EventLoopGroup workerGroup;
    private Channel mqttChannel;
    private Channel wsChannel;

    // 协议处理器注册表
    private final Map<String, ChannelHandler> protocolHandlers = new HashMap<>();

    public NettyServer() {
        this.bossGroup = new NioEventLoopGroup();
        this.workerGroup = new NioEventLoopGroup();
    }

    /**
     * 注册协议处理器
     * @param protocol 协议名称
     * @param handler 处理器
     */
    public void registerProtocolHandler(String protocol, ChannelHandler handler) {
        protocolHandlers.put(protocol, handler);
        logger.info("Protocol handler registered: {}", protocol);
    }

    /**
     * 启动MQTT服务器
     */
    private void startMqttServer() {
        try {
            ServerBootstrap bootstrap = new ServerBootstrap();
            bootstrap.group(bossGroup, workerGroup)
                    .channel(NioServerSocketChannel.class)
                    .childHandler(new ChannelInitializer<SocketChannel>() {
                        @Override
                        protected void initChannel(SocketChannel ch) {
                            ChannelPipeline pipeline = ch.pipeline();
                            // 空闲检测
                            pipeline.addLast("idle", new IdleStateHandler(60, 0, 0, TimeUnit.SECONDS));
                            // MQTT编解码器
                            pipeline.addLast("decoder", new MqttDecoder());
                            pipeline.addLast("encoder", MqttEncoder.INSTANCE);

                            // 获取MQTT处理器
                            ChannelHandler mqttHandler = protocolHandlers.get("mqtt");
                            if (mqttHandler != null) {
                                pipeline.addLast("handler", mqttHandler);
                            } else {
                                pipeline.addLast("handler", new DefaultMqttHandler());
                            }
                        }
                    })
                    .option(ChannelOption.SO_BACKLOG, 128)
                    .childOption(ChannelOption.SO_KEEPALIVE, true);

            // 绑定端口并启动服务器
            ChannelFuture future = bootstrap.bind(port).sync();
            mqttChannel = future.channel();
            logger.info("MQTT server started on port {}", port);
        } catch (Exception e) {
            logger.error("Failed to start MQTT server", e);
        }
    }

    /**
     * 启动WebSocket服务器
     */
    private void startWebSocketServer() {
        try {
            ServerBootstrap bootstrap = new ServerBootstrap();
            bootstrap.group(bossGroup, workerGroup)
                    .channel(NioServerSocketChannel.class)
                    .childHandler(new ChannelInitializer<SocketChannel>() {
                        @Override
                        protected void initChannel(SocketChannel ch) {
                            ChannelPipeline pipeline = ch.pipeline();
                            // HTTP编解码器
                            pipeline.addLast(new HttpServerCodec());
                            pipeline.addLast(new ChunkedWriteHandler());
                            pipeline.addLast(new HttpObjectAggregator(8192));

                            // WebSocket协议处理
                            pipeline.addLast(new WebSocketServerProtocolHandler(websocketPath, null, true));

                            // 获取WebSocket处理器
                            ChannelHandler wsHandler = protocolHandlers.get("websocket");
                            if (wsHandler != null) {
                                pipeline.addLast("handler", wsHandler);
                            } else {
                                pipeline.addLast("handler", new DefaultWebSocketHandler());
                            }
                        }
                    })
                    .option(ChannelOption.SO_BACKLOG, 128)
                    .childOption(ChannelOption.SO_KEEPALIVE, true);

            // 绑定端口并启动服务器
            ChannelFuture future = bootstrap.bind(websocketPort).sync();
            wsChannel = future.channel();
            logger.info("WebSocket server started on port {}", websocketPort);
        } catch (Exception e) {
            logger.error("Failed to start WebSocket server", e);
        }
    }

    /**
     * 启动服务器
     */
    @PostConstruct
    public void start() {
        startMqttServer();
        startWebSocketServer();
        logger.info("NettyServer started successfully");
    }

    /**
     * 关闭服务器
     */
    @PreDestroy
    public void stop() {
        try {
            if (mqttChannel != null) {
                mqttChannel.close().sync();
            }
            if (wsChannel != null) {
                wsChannel.close().sync();
            }
            bossGroup.shutdownGracefully();
            workerGroup.shutdownGracefully();
            logger.info("NettyServer stopped");
        } catch (InterruptedException e) {
            logger.error("Error stopping NettyServer", e);
        }
    }
}
