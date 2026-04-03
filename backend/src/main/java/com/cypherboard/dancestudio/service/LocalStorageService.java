package com.cypherboard.dancestudio.service;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Locale;
import java.util.UUID;

@Service
public class LocalStorageService {

    private static final DateTimeFormatter TS = DateTimeFormatter.ofPattern("yyyyMMddHHmmss");

    public String save(MultipartFile file, String subDir) throws IOException {
        String original = file.getOriginalFilename() != null ? file.getOriginalFilename() : "file";
        String ext = "";
        int idx = original.lastIndexOf('.');
        if (idx >= 0 && idx < original.length() - 1) {
            ext = original.substring(idx + 1).toLowerCase(Locale.ROOT);
        }

        String name = LocalDateTime.now().format(TS) + "_" + UUID.randomUUID().toString().substring(0, 8) + (ext.isBlank() ? "" : "." + ext);

        Path dir = Path.of("uploads", subDir).toAbsolutePath().normalize();
        Files.createDirectories(dir);

        Path target = dir.resolve(name);
        Files.copy(file.getInputStream(), target);

        return "/uploads/" + subDir + "/" + name;
    }
}

