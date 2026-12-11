package com.diandian.iot.plugin.netty;

import io.netty.channel.ChannelHandlerContext;
import io.netty.channel.SimpleChannelInboundHandler;
import io.netty.handler.codec.mqtt.*;
import io.netty.handler.timeout.IdleStateEvent;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

/**
 * 默认MQTT协议处理器
 */
public class DefaultMqttHandler extends SimpleChannelInboundHandler<MqttMessage> {
    private static final Logger logger = LoggerFactory.getLogger(DefaultMqttHandler.class);

    @Override
    protected void channelRead0(ChannelHandlerContext ctx, MqttMessage msg) {
        MqttMessageType messageType = msg.fixedHeader().messageType();
        logger.debug("Received MQTT message: {}", messageType);

        switch (messageType) {
            case CONNECT:
                handleConnect(ctx, (MqttConnectMessage) msg);
                break;
            case PUBLISH:
                handlePublish(ctx, (MqttPublishMessage) msg);
                break;
            case SUBSCRIBE:
                handleSubscribe(ctx, (MqttSubscribeMessage) msg);
                break;
            case UNSUBSCRIBE:
                handleUnsubscribe(ctx, (MqttUnsubscribeMessage) msg);
                break;
            case PINGREQ:
                handlePingReq(ctx);
                break;
            case DISCONNECT:
                handleDisconnect(ctx);
                break;
            default:
                logger.warn("Unsupported message type: {}", messageType);
        }
    }

    private void handleConnect(ChannelHandlerContext ctx, MqttConnectMessage msg) {
        // 处理连接请求
        String clientId = msg.payload().clientIdentifier();
        logger.info("Client connected: {}", clientId);

        // 返回连接确认
        MqttConnAckMessage connAckMessage = MqttMessageFactory.newMessage(
                new MqttFixedHeader(MqttMessageType.CONNACK, false, MqttQoS.AT_MOST_ONCE, false, 0),
                new MqttConnAckVariableHeader(MqttConnectReturnCode.CONNECTION_ACCEPTED, false),
                null);
        ctx.writeAndFlush(connAckMessage);
    }

    private void handlePublish(ChannelHandlerContext ctx, MqttPublishMessage msg) {
        // 处理消息发布
        String topic = msg.variableHeader().topicName();
        int qosLevel = msg.fixedHeader().qosLevel().value();
        int messageId = msg.variableHeader().messageId();

        logger.info("Message published: topic={}, qos={}, messageId={}", topic, qosLevel, messageId);

        // 根据QoS返回确认
        if (qosLevel > 0) {
            MqttPubAckMessage pubAckMessage = MqttMessageFactory.newMessage(
                    new MqttFixedHeader(MqttMessageType.PUBACK, false, MqttQoS.AT_MOST_ONCE, false, 0),
                    MqttMessageIdVariableHeader.from(messageId),
                    null);
            ctx.writeAndFlush(pubAckMessage);
        }
    }

    private void handleSubscribe(ChannelHandlerContext ctx, MqttSubscribeMessage msg) {
        // 处理订阅请求
        int messageId = msg.variableHeader().messageId();

        // 返回订阅确认
        MqttSubAckMessage subAckMessage = MqttMessageFactory.newMessage(
                new MqttFixedHeader(MqttMessageType.SUBACK, false, MqttQoS.AT_MOST_ONCE, false, 0),
                MqttMessageIdVariableHeader.from(messageId),
                new MqttSubAckPayload(0)); // 假设所有订阅都成功，QoS 0
        ctx.writeAndFlush(subAckMessage);
    }

    private void handleUnsubscribe(ChannelHandlerContext ctx, MqttUnsubscribeMessage msg) {
        // 处理取消订阅请求
        int messageId = msg.variableHeader().messageId();

        // 返回取消订阅确认
        MqttUnsubAckMessage unsubAckMessage = MqttMessageFactory.newMessage(
                new MqttFixedHeader(MqttMessageType.UNSUBACK, false, MqttQoS.AT_MOST_ONCE, false, 0),
                MqttMessageIdVariableHeader.from(messageId),
                null);
        ctx.writeAndFlush(unsubAckMessage);
    }

    private void handlePingReq(ChannelHandlerContext ctx) {
        // 处理Ping请求
        MqttMessage pingRespMessage = MqttMessageFactory.newMessage(
                new MqttFixedHeader(MqttMessageType.PINGRESP, false, MqttQoS.AT_MOST_ONCE, false, 0),
                null,
                null);
        ctx.writeAndFlush(pingRespMessage);
    }

    private void handleDisconnect(ChannelHandlerContext ctx) {
        // 处理断开连接请求
        logger.info("Client disconnected");
        ctx.close();
    }

    @Override
    public void userEventTriggered(ChannelHandlerContext ctx, Object evt) throws Exception {
        if (evt instanceof IdleStateEvent) {
            // 处理空闲超时
            logger.info("Channel idle timeout, closing connection");
            ctx.close();
        } else {
            super.userEventTriggered(ctx, evt);
        }
    }

    @Override
    public void exceptionCaught(ChannelHandlerContext ctx, Throwable cause) {
        logger.error("Exception caught in MQTT handler", cause);
        ctx.close();
    }
}
