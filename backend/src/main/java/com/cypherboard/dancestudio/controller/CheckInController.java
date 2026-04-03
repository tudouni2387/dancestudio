package com.cypherboard.dancestudio.controller;

import com.cypherboard.dancestudio.domain.Booking;
import com.cypherboard.dancestudio.domain.CheckInRecord;
import com.cypherboard.dancestudio.repository.BookingRepository;
import com.cypherboard.dancestudio.repository.CheckInRecordRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.constraints.NotNull;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/checkins")
@Tag(name = "签到管理")
public class CheckInController {

    private final CheckInRecordRepository checkInRecordRepository;
    private final BookingRepository bookingRepository;

    public CheckInController(CheckInRecordRepository checkInRecordRepository, BookingRepository bookingRepository) {
        this.checkInRecordRepository = checkInRecordRepository;
        this.bookingRepository = bookingRepository;
    }

    public record CheckInRequest(@NotNull Long bookingId) {
    }

    @GetMapping("/byBooking/{bookingId}")
    @Operation(summary = "根据预约ID查询签到记录")
    public List<CheckInRecord> listByBooking(@PathVariable Long bookingId) {
        return checkInRecordRepository.findByBookingId(bookingId);
    }

    @PostMapping
    @Operation(summary = "签到（根据预约ID）")
    public ResponseEntity<CheckInRecord> checkIn(@RequestBody CheckInRequest request) {
        return bookingRepository.findById(request.bookingId())
                .map(booking -> {
                    if (!"CANCELED".equalsIgnoreCase(booking.getStatus())) {
                        booking.setStatus("CHECKED_IN");
                        bookingRepository.save(booking);
                    }
                    CheckInRecord record = new CheckInRecord();
                    record.setBookingId(booking.getId());
                    record.setCheckInTime(LocalDateTime.now());
                    return ResponseEntity.ok(checkInRecordRepository.save(record));
                })
                .orElseGet(() -> ResponseEntity.notFound().build());
    }
}

