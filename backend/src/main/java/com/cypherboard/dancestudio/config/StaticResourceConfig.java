package com.cypherboard.dancestudio.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;

@Configuration
public class StaticResourceConfig implements WebMvcConfigurer {
    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        // 为避免“从不同目录启动后端导致上传图片不显示”，这里同时挂载多处可能的 uploads 目录。
        // 典型情况：
        // - 从项目根目录启动：uploads/ 在 CWD/uploads，backend/uploads 在 CWD/backend/uploads
        // - 从 backend/ 启动：uploads/ 在 ../uploads，backend/uploads 在 CWD/uploads
        Path uploads1 = Path.of("uploads").toAbsolutePath().normalize();                 // CWD/uploads
        Path uploads2 = Path.of("backend/uploads").toAbsolutePath().normalize();        // CWD/backend/uploads
        Path uploads3 = Path.of("..", "uploads").toAbsolutePath().normalize();          // CWD/../uploads
        Path uploads4 = Path.of("..", "backend", "uploads").toAbsolutePath().normalize(); // CWD/../backend/uploads

        List<Path> candidates = List.of(uploads1, uploads2, uploads3, uploads4);
        List<String> locations = new ArrayList<>();
        for (Path p : candidates) {
            if (Files.exists(p) && Files.isDirectory(p)) {
                locations.add("file:" + p + "/");
            }
        }

        // 至少要有一个目录，否则回退到 uploads1（让运行时更明显地报错）
        if (locations.isEmpty()) {
            locations.add("file:" + uploads1 + "/");
        }

        registry.addResourceHandler("/uploads/**")
                .addResourceLocations(locations.toArray(new String[0]));
    }
}

