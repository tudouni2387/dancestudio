package com.cypherboard.dancestudio.repository;

import com.cypherboard.dancestudio.domain.CheckInRecord;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CheckInRecordRepository extends JpaRepository<CheckInRecord, Long> {

    List<CheckInRecord> findByBookingId(Long bookingId);
}

