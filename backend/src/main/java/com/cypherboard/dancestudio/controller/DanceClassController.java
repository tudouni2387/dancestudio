package com.cypherboard.dancestudio.controller;

import com.cypherboard.dancestudio.domain.DanceClass;
import com.cypherboard.dancestudio.repository.DanceClassRepository;
import com.cypherboard.dancestudio.service.LocalStorageService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/classes")
@Tag(name = "课程管理")
public class DanceClassController {

    private final DanceClassRepository danceClassRepository;
    private final LocalStorageService localStorageService;

    public DanceClassController(DanceClassRepository danceClassRepository, LocalStorageService localStorageService) {
        this.danceClassRepository = danceClassRepository;
        this.localStorageService = localStorageService;
    }

    @GetMapping
    @Operation(summary = "查询课程列表（可按分类和日期筛选）")
    public List<DanceClass> list(
            @RequestParam(required = false) String category,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date
    ) {
        List<DanceClass> result;
        if (category != null && !category.isBlank()) {
            result = danceClassRepository.findByCategoryIgnoreCase(category);
        } else {
            result = danceClassRepository.findAll();
        }

        if (date != null) {
            LocalDateTime start = date.atStartOfDay();
            LocalDateTime end = date.atTime(LocalTime.MAX);
            result = result.stream()
                    .filter(dc -> !dc.getStartTime().isBefore(start) && !dc.getStartTime().isAfter(end))
                    .toList();
        }
        return result;
    }

    @GetMapping("/{id}")
    @Operation(summary = "根据ID查询单个课程")
    public ResponseEntity<DanceClass> getById(@PathVariable Long id) {
        return danceClassRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PostMapping
    @Operation(summary = "创建课程")
    public DanceClass create(@RequestBody DanceClass danceClass) {
        // 给默认值，避免仪表盘统计出现 null
        if (danceClass.getUnitPrice() == null) {
            danceClass.setUnitPrice(java.math.BigDecimal.ZERO);
        }
        if (danceClass.getInstructorShareRate() == null) {
            danceClass.setInstructorShareRate(new java.math.BigDecimal("0.5"));
        }
        return danceClassRepository.save(danceClass);
    }

    @PutMapping("/{id}")
    @Operation(summary = "更新课程")
    public ResponseEntity<DanceClass> update(@PathVariable Long id, @RequestBody DanceClass update) {
        return danceClassRepository.findById(id)
                .map(existing -> {
                    existing.setName(update.getName());
                    existing.setInstructor(update.getInstructor());
                    existing.setCategory(update.getCategory());
                    existing.setStartTime(update.getStartTime());
                    existing.setDurationMinutes(update.getDurationMinutes());
                    existing.setRoom(update.getRoom());
                    existing.setCapacity(update.getCapacity());
                    if (update.getUnitPrice() != null) existing.setUnitPrice(update.getUnitPrice());
                    if (update.getInstructorShareRate() != null) existing.setInstructorShareRate(update.getInstructorShareRate());
                    if (update.getCoverImageUrl() != null) existing.setCoverImageUrl(update.getCoverImageUrl());
                    return ResponseEntity.ok(danceClassRepository.save(existing));
                })
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PostMapping("/{id}/cover")
    @Operation(summary = "上传课程封面图片")
    public ResponseEntity<?> uploadCover(@PathVariable Long id, @RequestParam("file") MultipartFile file) {
        return danceClassRepository.findById(id)
                .map(dc -> {
                    try {
                        String url = localStorageService.save(file, "courses");
                        dc.setCoverImageUrl(url);
                        danceClassRepository.save(dc);
                        return ResponseEntity.ok(Map.of("url", url));
                    } catch (Exception e) {
                        return ResponseEntity.badRequest().body(Map.of("message", "封面上传失败: " + e.getMessage()));
                    }
                })
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "删除课程")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (!danceClassRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        danceClassRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}

