package com.cypherboard.dancestudio.repository;

import com.cypherboard.dancestudio.domain.Booking;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    List<Booking> findByDanceClassId(Long danceClassId);

    List<Booking> findByStudentPhone(String studentPhone);
}

