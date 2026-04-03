package com.cypherboard.dancestudio.repository;

import com.cypherboard.dancestudio.domain.DanceClass;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;

public interface DanceClassRepository extends JpaRepository<DanceClass, Long> {

    List<DanceClass> findByCategoryIgnoreCase(String category);

    List<DanceClass> findByStartTimeBetween(LocalDateTime start, LocalDateTime end);
}

