package com.cypherboard.dancestudio.dto;

import jakarta.validation.constraints.NotBlank;

public class VideoCreateRequest {

    @NotBlank
    private String title;

    @NotBlank
    private String category;

    @NotBlank
    private String videoKey; // 七牛云中的文件 key

    private String thumbnailKey; // 缩略图 key（可选）

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public String getVideoKey() {
        return videoKey;
    }

    public void setVideoKey(String videoKey) {
        this.videoKey = videoKey;
    }

    public String getThumbnailKey() {
        return thumbnailKey;
    }

    public void setThumbnailKey(String thumbnailKey) {
        this.thumbnailKey = thumbnailKey;
    }
}
