package com.cypherboard.dancestudio.repository;

import com.cypherboard.dancestudio.domain.Video;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface VideoRepository extends JpaRepository<Video, Long> {

    List<Video> findByCategoryIgnoreCase(String category);

    List<Video> findAllByOrderByCreatedAtDesc();

    List<Video> findByUserIdOrderByCreatedAtDesc(Long userId);
}
