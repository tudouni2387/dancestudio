package com.cypherboard.dancestudio.controller;

import com.cypherboard.dancestudio.domain.Booking;
import com.cypherboard.dancestudio.domain.DanceClass;
import com.cypherboard.dancestudio.repository.BookingRepository;
import com.cypherboard.dancestudio.repository.DanceClassRepository;
import com.cypherboard.dancestudio.repository.UserRepository;
import com.cypherboard.dancestudio.repository.VideoRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/dashboard")
@Tag(name = "仪表盘统计")
public class DashboardController {

    private final UserRepository userRepository;
    private final DanceClassRepository danceClassRepository;
    private final BookingRepository bookingRepository;
    private final VideoRepository videoRepository;

    public DashboardController(UserRepository userRepository,
                               DanceClassRepository danceClassRepository,
                               BookingRepository bookingRepository,
                               VideoRepository videoRepository) {
        this.userRepository = userRepository;
        this.danceClassRepository = danceClassRepository;
        this.bookingRepository = bookingRepository;
        this.videoRepository = videoRepository;
    }

    private static final BigDecimal DEFAULT_SHARE_RATE = new BigDecimal("0.5");

    private boolean isEffectiveBooking(Booking b) {
        return b != null && b.getStatus() != null && !"CANCELED".equalsIgnoreCase(b.getStatus());
    }

    private BigDecimal safeUnitPrice(DanceClass dc) {
        if (dc == null || dc.getUnitPrice() == null) return BigDecimal.ZERO;
        return dc.getUnitPrice();
    }

    private BigDecimal safeShareRate(DanceClass dc) {
        if (dc == null || dc.getInstructorShareRate() == null) return DEFAULT_SHARE_RATE;
        return dc.getInstructorShareRate();
    }

    public record TodayClassItem(
            Long classId,
            String name,
            String instructor,
            String category,
            LocalDateTime startTime,
            Integer durationMinutes,
            BigDecimal unitPrice,
            int bookingCount,
            BigDecimal grossRevenue
    ) {}

    public record InstructorRevenueItem(
            String instructor,
            int bookingCount,
            BigDecimal grossRevenue,
            BigDecimal instructorPayout
    ) {}

    public record CategoryPopularityItem(
            String category,
            int bookingCount
    ) {}

    public record DailyRevenueItem(
            LocalDate date,
            int bookingCount,
            BigDecimal grossRevenue
    ) {}

    @GetMapping("/summary")
    @Operation(summary = "仪表盘首页统计概要")
    public Map<String, Object> summary() {
        Map<String, Object> result = new HashMap<>();

        long memberCount = userRepository.count();
        long videoCount = videoRepository.count();

        LocalDate today = LocalDate.now();
        LocalDateTime startOfDay = today.atStartOfDay();
        LocalDateTime endOfDay = today.atTime(LocalTime.MAX);
        List<DanceClass> todayClasses = danceClassRepository.findByStartTimeBetween(startOfDay, endOfDay);

        int todayBookingCount = 0;
        BigDecimal todayGrossRevenue = BigDecimal.ZERO;
        BigDecimal todayInstructorPayout = BigDecimal.ZERO;
        for (DanceClass dc : todayClasses) {
            List<Booking> bookings = bookingRepository.findByDanceClassId(dc.getId());
            int cnt = (int) bookings.stream().filter(this::isEffectiveBooking).count();
            BigDecimal gross = safeUnitPrice(dc).multiply(BigDecimal.valueOf(cnt));
            BigDecimal payout = gross.multiply(safeShareRate(dc));
            todayBookingCount += cnt;
            todayGrossRevenue = todayGrossRevenue.add(gross);
            todayInstructorPayout = todayInstructorPayout.add(payout);
        }
        BigDecimal todayNetRevenue = todayGrossRevenue.subtract(todayInstructorPayout);

        result.put("memberCount", memberCount);
        result.put("videoCount", videoCount);
        result.put("todayClassCount", todayClasses.size());
        result.put("todayBookings", todayBookingCount);
        result.put("todayGrossRevenue", todayGrossRevenue);
        result.put("todayInstructorPayout", todayInstructorPayout);
        result.put("todayNetRevenue", todayNetRevenue);
        result.put("defaultShareRate", DEFAULT_SHARE_RATE);

        return result;
    }

    @GetMapping("/today-classes")
    @Operation(summary = "今日课程（与导师实际课程对应，并带上预约人数/营收）")
    public List<TodayClassItem> todayClasses() {
        LocalDate today = LocalDate.now();
        LocalDateTime startOfDay = today.atStartOfDay();
        LocalDateTime endOfDay = today.atTime(LocalTime.MAX);

        List<DanceClass> classes = danceClassRepository.findByStartTimeBetween(startOfDay, endOfDay);
        List<TodayClassItem> items = new ArrayList<>();
        for (DanceClass dc : classes) {
            int cnt = (int) bookingRepository.findByDanceClassId(dc.getId()).stream().filter(this::isEffectiveBooking).count();
            BigDecimal gross = safeUnitPrice(dc).multiply(BigDecimal.valueOf(cnt));
            items.add(new TodayClassItem(
                    dc.getId(),
                    dc.getName(),
                    dc.getInstructor(),
                    dc.getCategory(),
                    dc.getStartTime(),
                    dc.getDurationMinutes(),
                    safeUnitPrice(dc),
                    cnt,
                    gross
            ));
        }
        items.sort(Comparator.comparing(TodayClassItem::startTime, Comparator.nullsLast(Comparator.naturalOrder())));
        return items;
    }

    @GetMapping("/revenue-by-instructor")
    @Operation(summary = "按导师统计营收（人数*单价*分成），可按日期筛选（默认今天）")
    public List<InstructorRevenueItem> revenueByInstructor(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date
    ) {
        LocalDate d = date != null ? date : LocalDate.now();
        LocalDateTime start = d.atStartOfDay();
        LocalDateTime end = d.atTime(LocalTime.MAX);
        List<DanceClass> classes = danceClassRepository.findByStartTimeBetween(start, end);

        Map<String, List<DanceClass>> byInstructor = classes.stream()
                .filter(dc -> dc.getInstructor() != null && !dc.getInstructor().isBlank())
                .collect(Collectors.groupingBy(DanceClass::getInstructor));

        List<InstructorRevenueItem> items = new ArrayList<>();
        for (Map.Entry<String, List<DanceClass>> entry : byInstructor.entrySet()) {
            String instructor = entry.getKey();
            int bookingCount = 0;
            BigDecimal gross = BigDecimal.ZERO;
            BigDecimal payout = BigDecimal.ZERO;
            for (DanceClass dc : entry.getValue()) {
                int cnt = (int) bookingRepository.findByDanceClassId(dc.getId()).stream().filter(this::isEffectiveBooking).count();
                BigDecimal g = safeUnitPrice(dc).multiply(BigDecimal.valueOf(cnt));
                BigDecimal p = g.multiply(safeShareRate(dc));
                bookingCount += cnt;
                gross = gross.add(g);
                payout = payout.add(p);
            }
            items.add(new InstructorRevenueItem(instructor, bookingCount, gross, payout));
        }
        items.sort(Comparator.comparing(InstructorRevenueItem::grossRevenue).reversed());
        return items;
    }

    @GetMapping("/popularity-by-category")
    @Operation(summary = "按舞种受欢迎程度统计（以人数为直观展示），可按日期区间筛选（默认最近30天）")
    public List<CategoryPopularityItem> popularityByCategory(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to
    ) {
        LocalDate endDate = to != null ? to : LocalDate.now();
        LocalDate startDate = from != null ? from : endDate.minusDays(30);

        LocalDateTime start = startDate.atStartOfDay();
        LocalDateTime end = endDate.atTime(LocalTime.MAX);
        List<DanceClass> classes = danceClassRepository.findByStartTimeBetween(start, end);

        Map<String, Integer> counts = new HashMap<>();
        for (DanceClass dc : classes) {
            String cat = (dc.getCategory() == null || dc.getCategory().isBlank()) ? "UNKNOWN" : dc.getCategory().toUpperCase();
            int cnt = (int) bookingRepository.findByDanceClassId(dc.getId()).stream().filter(this::isEffectiveBooking).count();
            counts.merge(cat, cnt, Integer::sum);
        }
        return counts.entrySet().stream()
                .map(e -> new CategoryPopularityItem(e.getKey(), e.getValue()))
                .sorted(Comparator.comparing(CategoryPopularityItem::bookingCount).reversed())
                .toList();
    }

    @GetMapping("/daily-revenue")
    @Operation(summary = "日历形式的课程总收入（按课程日期聚合，默认当月）")
    public List<DailyRevenueItem> dailyRevenue(
            @RequestParam(required = false) String month
    ) {
        YearMonth ym = (month == null || month.isBlank()) ? YearMonth.now() : YearMonth.parse(month);
        LocalDate startDate = ym.atDay(1);
        LocalDate endDate = ym.atEndOfMonth();
        LocalDateTime start = startDate.atStartOfDay();
        LocalDateTime end = endDate.atTime(LocalTime.MAX);

        List<DanceClass> classes = danceClassRepository.findByStartTimeBetween(start, end);
        Map<LocalDate, List<DanceClass>> byDate = classes.stream()
                .filter(dc -> dc.getStartTime() != null)
                .collect(Collectors.groupingBy(dc -> dc.getStartTime().toLocalDate()));

        List<DailyRevenueItem> out = new ArrayList<>();
        for (LocalDate d : byDate.keySet()) {
            int bookingCount = 0;
            BigDecimal gross = BigDecimal.ZERO;
            for (DanceClass dc : byDate.getOrDefault(d, List.of())) {
                int cnt = (int) bookingRepository.findByDanceClassId(dc.getId()).stream().filter(this::isEffectiveBooking).count();
                bookingCount += cnt;
                gross = gross.add(safeUnitPrice(dc).multiply(BigDecimal.valueOf(cnt)));
            }
            out.add(new DailyRevenueItem(d, bookingCount, gross));
        }
        out.sort(Comparator.comparing(DailyRevenueItem::date));
        return out;
    }
}

