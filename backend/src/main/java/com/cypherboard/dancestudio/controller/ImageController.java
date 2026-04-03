package com.cypherboard.dancestudio.controller;

import com.cypherboard.dancestudio.service.LocalStorageService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

@RestController
@RequestMapping("/api/images")
@Tag(name = "图片上传")
public class ImageController {

    private final LocalStorageService localStorageService;

    public ImageController(LocalStorageService localStorageService) {
        this.localStorageService = localStorageService;
    }

    /**
     * 上传图片：video_cover 视频封面 | avatar 用户头像 | course_cover 课程封面
     */
    @PostMapping("/upload")
    @Operation(summary = "上传图片")
    public Map<String, String> upload(
            @RequestParam("file") MultipartFile file,
            @RequestParam("type") String type) {
        try {
            String prefix = switch (type) {
                case "video_cover" -> "covers";
                case "avatar" -> "avatars";
                case "course_cover" -> "courses";
                default -> throw new IllegalArgumentException("type 必须为 video_cover | avatar | course_cover");
            };
            String path = localStorageService.save(file, prefix);
            return Map.of("url", path);
        } catch (Exception e) {
            throw new RuntimeException("图片上传失败: " + e.getMessage());
        }
    }
}
