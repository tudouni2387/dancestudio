package com.cypherboard.dancestudio.controller;

import com.cypherboard.dancestudio.domain.Booking;
import com.cypherboard.dancestudio.dto.BookingRequest;
import com.cypherboard.dancestudio.repository.BookingRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/bookings")
@Tag(name = "预约管理")
public class BookingController {

    private final BookingRepository bookingRepository;

    public BookingController(BookingRepository bookingRepository) {
        this.bookingRepository = bookingRepository;
    }

    @GetMapping
    @Operation(summary = "查询所有预约")
    public List<Booking> list() {
        return bookingRepository.findAll();
    }

    @GetMapping("/{id}")
    @Operation(summary = "根据ID查询单个预约")
    public ResponseEntity<Booking> getById(@PathVariable Long id) {
        return bookingRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @GetMapping("/byClass/{classId}")
    @Operation(summary = "根据课程ID查询预约")
    public List<Booking> listByClass(@PathVariable Long classId) {
        return bookingRepository.findByDanceClassId(classId);
    }

    @GetMapping("/byPhone")
    @Operation(summary = "根据学员手机号查询我的预约")
    public List<Booking> listByPhone(@RequestParam String phone) {
        return bookingRepository.findByStudentPhone(phone);
    }

    @PostMapping
    @Operation(summary = "创建预约")
    public Booking create(@Valid @RequestBody BookingRequest request) {
        Booking booking = new Booking();
        booking.setDanceClassId(request.getDanceClassId());
        booking.setStudentName(request.getStudentName());
        booking.setStudentPhone(request.getStudentPhone());
        booking.setCreatedAt(LocalDateTime.now());
        booking.setStatus("CREATED");
        return bookingRepository.save(booking);
    }

    @PutMapping("/{id}/cancel")
    @Operation(summary = "取消预约")
    public ResponseEntity<Booking> cancel(@PathVariable Long id) {
        return bookingRepository.findById(id)
                .map(b -> {
                    b.setStatus("CANCELED");
                    return ResponseEntity.ok(bookingRepository.save(b));
                })
                .orElseGet(() -> ResponseEntity.notFound().build());
    }
}

