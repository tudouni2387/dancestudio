package com.cypherboard.dancestudio.controller;

import com.cypherboard.dancestudio.domain.Video;
import com.cypherboard.dancestudio.dto.VideoCreateRequest;
import com.cypherboard.dancestudio.repository.VideoRepository;
import com.cypherboard.dancestudio.service.CloudinaryVideoService;
import com.cypherboard.dancestudio.service.LocalStorageService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/videos")
@Tag(name = "视频管理")
public class VideoController {

    private final VideoRepository videoRepository;
    private final LocalStorageService localStorageService;
    private final CloudinaryVideoService cloudinaryVideoService;

    public VideoController(VideoRepository videoRepository,
                           LocalStorageService localStorageService,
                           CloudinaryVideoService cloudinaryVideoService) {
        this.videoRepository = videoRepository;
        this.localStorageService = localStorageService;
        this.cloudinaryVideoService = cloudinaryVideoService;
    }

    @PostMapping("/upload")
    @Operation(summary = "通过后端代理上传视频到 Cloudinary，可同时上传封面图片文件或传入封面 URL")
    public Video uploadVideo(
            @RequestParam("file") MultipartFile file,
            @RequestParam("title") String title,
            @RequestParam(value = "category", defaultValue = "HIPHOP") String category,
            @RequestParam(value = "userId", required = false) Long userId,
            @RequestParam(value = "coverUrl", required = false) String coverUrl,
            @RequestParam(value = "cover", required = false) MultipartFile coverFile) {
        try {
            // 视频走 Cloudinary 云端存储，返回可直接播放的 https 链接
            String videoUrl = cloudinaryVideoService.uploadVideo(file);
            Video video = new Video();
            video.setTitle(title);
            video.setCategory(category);
            video.setVideoUrl(videoUrl);
            video.setUserId(userId);

            // 封面仍保存在本地 uploads 目录：优先使用上传的封面文件，其次使用传入的封面 URL
            if (coverFile != null && !coverFile.isEmpty()) {
                String coverImageUrl = localStorageService.save(coverFile, "covers");
                video.setThumbnailUrl(coverImageUrl);
            } else if (coverUrl != null && !coverUrl.isBlank()) {
                video.setThumbnailUrl(coverUrl);
            }

            video.setCreatedAt(LocalDateTime.now());
            video.setLikes(0);
            video.setComments(0);
            return videoRepository.save(video);
        } catch (Exception e) {
            throw new RuntimeException("上传失败: " + e.getMessage(), e);
        }
    }

    @GetMapping
    @Operation(summary = "查询视频列表（可按分类、用户筛选）")
    public List<Video> list(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) Long userId) {
        if (userId != null) {
            return videoRepository.findByUserIdOrderByCreatedAtDesc(userId);
        }
        if (category != null && !category.isBlank()) {
            return videoRepository.findByCategoryIgnoreCase(category);
        }
        return videoRepository.findAllByOrderByCreatedAtDesc();
    }

    @GetMapping("/{id}")
    @Operation(summary = "根据ID查询单个视频")
    public ResponseEntity<Video> getById(@PathVariable Long id) {
        return videoRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PostMapping
    @Operation(summary = "创建视频记录（兼容旧逻辑）")
    public Video create(@Valid @RequestBody VideoCreateRequest request) {
        Video video = new Video();
        video.setTitle(request.getTitle());
        video.setCategory(request.getCategory());
        // 兼容旧逻辑：videoKey 如果是完整 URL/路径就直接用，否则当作 key 拼接本地路径
        String videoUrl = request.getVideoKey();
        video.setVideoUrl(videoUrl);
        if (request.getThumbnailKey() != null && !request.getThumbnailKey().isBlank()) {
            video.setThumbnailUrl(request.getThumbnailKey());
        }
        video.setCreatedAt(LocalDateTime.now());
        video.setLikes(0);
        video.setComments(0);
        return videoRepository.save(video);
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "删除视频记录")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (!videoRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        videoRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
