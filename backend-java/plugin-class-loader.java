package com.diandian.iot.plugin.core;

import java.io.File;
import java.net.URL;
import java.net.URLClassLoader;

/**
 * 插件类加载器
 * 负责从JAR文件中加载插件类
 */
public class PluginClassLoader {
    private final URLClassLoader classLoader;

    /**
     * 构造函数
     * @param jarFile 插件JAR文件
     * @throws Exception 如果加载失败
     */
    public PluginClassLoader(File jarFile) throws Exception {
        // 创建URL类加载器，加载插件JAR
        URL jarUrl = jarFile.toURI().toURL();
        this.classLoader = new URLClassLoader(
                new URL[] { jarUrl },
                this.getClass().getClassLoader()
        );
    }

    /**
     * 加载插件
     * @param pluginKey 插件标识，通常是插件主类的完全限定名
     * @return 插件实例
     * @throws Exception 如果加载失败
     */
    public Plugin loadPlugin(String pluginKey) throws Exception {
        // 加载插件主类
        Class<?> pluginClass = classLoader.loadClass(pluginKey);

        // 验证类是否实现了Plugin接口
        if (!Plugin.class.isAssignableFrom(pluginClass)) {
            throw new ClassCastException(pluginKey + " does not implement the Plugin interface");
        }

        // 创建并返回插件实例
        return (Plugin) pluginClass.getDeclaredConstructor().newInstance();
    }

    /**
     * 关闭类加载器
     */
    public void close() {
        try {
            classLoader.close();
        } catch (Exception e) {
            // 忽略关闭异常
        }
    }
}
