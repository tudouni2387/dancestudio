package com.cypherboard.dancestudio.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class BookingRequest {

    @NotNull
    private Long danceClassId;

    @NotBlank
    private String studentName;

    private String studentPhone;

    public Long getDanceClassId() {
        return danceClassId;
    }

    public void setDanceClassId(Long danceClassId) {
        this.danceClassId = danceClassId;
    }

    public String getStudentName() {
        return studentName;
    }

    public void setStudentName(String studentName) {
        this.studentName = studentName;
    }

    public String getStudentPhone() {
        return studentPhone;
    }

    public void setStudentPhone(String studentPhone) {
        this.studentPhone = studentPhone;
    }
}

