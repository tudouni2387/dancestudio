package com.cypherboard.dancestudio.service;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Map;

@Service
public class CloudinaryVideoService {

    private static final Logger log = LoggerFactory.getLogger(CloudinaryVideoService.class);

    private final Cloudinary cloudinary;

    public CloudinaryVideoService(
            @Value("${cloudinary.cloud-name}") String cloudName,
            @Value("${cloudinary.api-key}") String apiKey,
            @Value("${cloudinary.api-secret}") String apiSecret) {

        this.cloudinary = new Cloudinary(ObjectUtils.asMap(
                "cloud_name", cloudName,
                "api_key", apiKey,
                "api_secret", apiSecret
        ));
    }

    /**
     * 上传视频到 Cloudinary，返回可直接在浏览器播放的 https 链接（secure_url）
     */
    public String uploadVideo(MultipartFile file) throws IOException {
        log.info("开始上传到 Cloudinary，文件名={}，大小={} bytes", file.getOriginalFilename(), file.getSize());
        Map<?, ?> result = cloudinary.uploader().upload(
                file.getBytes(),
                ObjectUtils.asMap(
                        "resource_type", "video",
                        "folder", "dance_videos",
                        // 统一转码为 mp4（H.264/AAC），浏览器通用性更好
                        "format", "mp4"
                )
        );
        Object secureUrl = result.get("secure_url");
        if (secureUrl == null) {
            secureUrl = result.get("url");
        }
        String url = secureUrl != null ? secureUrl.toString() : null;
        log.info("Cloudinary 上传完成，返回 URL={}", url);
        return url;
    }
}

