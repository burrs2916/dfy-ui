package com.diandian.iot.plugin.controller;

import com.diandian.common.core.domain.R;
import com.diandian.iot.plugin.core.PluginManager;
import com.diandian.iot.plugin.model.PluginConfig;
import com.diandian.iot.plugin.model.PluginInstance;
import com.diandian.iot.plugin.service.PluginConfigService;
import com.diandian.iot.plugin.service.PluginInstanceService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.util.List;
import java.util.UUID;

/**
 * 插件管理控制器
 */
@RestController
@RequestMapping("/admin-api/iot")
public class PluginController {

    @Autowired
    private PluginManager pluginManager;

    @Autowired
    private PluginConfigService pluginConfigService;

    @Autowired
    private PluginInstanceService pluginInstanceService;

    /**
     * 上传插件文件
     * @param id 插件配置ID
     * @param file 插件JAR文件
     * @return 操作结果
     */
    @PostMapping("/plugin-config/upload-file")
    public R<String> uploadPluginFile(@RequestParam("id") Long id, @RequestParam("file") MultipartFile file) {
        try {
            // 检查插件配置是否存在
            PluginConfig config = pluginConfigService.getPluginConfig(id);
            if (config == null) {
                return R.error("插件配置不存在");
            }

            // 保存文件到临时目录
            String originalFilename = file.getOriginalFilename();
            String extension = originalFilename.substring(originalFilename.lastIndexOf("."));
            String fileName = UUID.randomUUID().toString() + extension;
            File destFile = new File(System.getProperty("java.io.tmpdir"), fileName);
            file.transferTo(destFile);

            // 加载插件
            pluginManager.loadPlugin(config, destFile);

            // 更新插件配置
            config.setFileName(originalFilename);
            pluginConfigService.updatePluginConfig(config);

            return R.ok("上传成功");
        } catch (Exception e) {
            return R.error("上传失败: " + e.getMessage());
        }
    }

    /**
     * 获取插件实例列表
     * @param pluginId 插件ID
     * @return 插件实例列表
     */
    @GetMapping("/plugin-instance/list")
    public R<List<PluginInstance>> getPluginInstanceList(@RequestParam("pluginId") Long pluginId) {
        try {
            List<PluginInstance> instances = pluginManager.getInstancesByPluginId(pluginId);
            return R.ok(instances);
        } catch (Exception e) {
            return R.error("获取插件实例列表失败: " + e.getMessage());
        }
    }

    /**
     * 创建插件实例
     * @param instance 插件实例信息
     * @return 操作结果
     */
    @PostMapping("/plugin-instance/create")
    public R<Void> createPluginInstance(@RequestBody PluginInstanceVO instance) {
        try {
            // 获取插件配置
            PluginConfig config = pluginConfigService.getPluginConfig(instance.getPluginId());
            if (config == null) {
                return R.error("插件配置不存在");
            }

            // 创建插件实例
            Long instanceId = pluginInstanceService.createPluginInstance(instance);
            pluginManager.createInstance(instanceId, config.getPluginKey(), instance.getConfig());

            return R.ok();
        } catch (Exception e) {
            return R.error("创建插件实例失败: " + e.getMessage());
        }
    }

    /**
     * 启动插件实例
     * @param id 实例ID
     * @return 操作结果
     */
    @PutMapping("/plugin-instance/start")
    public R<Void> startPluginInstance(@RequestParam("id") Long id) {
        try {
            pluginManager.startInstance(id);
            pluginInstanceService.updatePluginInstanceStatus(id, PluginInstance.Status.RUNNING.getValue());
            return R.ok();
        } catch (Exception e) {
            return R.error("启动插件实例失败: " + e.getMessage());
        }
    }

    /**
     * 停止插件实例
     * @param id 实例ID
     * @return 操作结果
     */
    @PutMapping("/plugin-instance/stop")
    public R<Void> stopPluginInstance(@RequestParam("id") Long id) {
        try {
            pluginManager.stopInstance(id);
            pluginInstanceService.updatePluginInstanceStatus(id, PluginInstance.Status.STOPPED.getValue());
            return R.ok();
        } catch (Exception e) {
            return R.error("停止插件实例失败: " + e.getMessage());
        }
    }

    /**
     * 删除插件实例
     * @param id 实例ID
     * @return 操作结果
     */
    @DeleteMapping("/plugin-instance/delete")
    public R<Void> deletePluginInstance(@RequestParam("id") Long id) {
        try {
            pluginManager.deleteInstance(id);
            pluginInstanceService.deletePluginInstance(id);
            return R.ok();
        } catch (Exception e) {
            return R.error("删除插件实例失败: " + e.getMessage());
        }
    }

    /**
     * 插件实例VO
     */
    public static class PluginInstanceVO {
        private Long id;
        private String name;
        private String description;
        private Long pluginId;
        private String config;

        // Getters and setters
        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }

        public String getName() { return name; }
        public void setName(String name) { this.name = name; }

        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }

        public Long getPluginId() { return pluginId; }
        public void setPluginId(Long pluginId) { this.pluginId = pluginId; }

        public String getConfig() { return config; }
        public void setConfig(String config) { this.config = config; }
    }
}
