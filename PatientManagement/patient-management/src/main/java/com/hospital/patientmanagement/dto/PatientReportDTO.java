package com.hospital.patientmanagement.dto;

import java.util.Map;

public class PatientReportDTO {

    private long totalPatients;
    private long activePatients;
    private long otherStatuses;
    private long upcomingAppointments;
    private long newPatients;

    private Map<String, Long> genderDistribution;
    private Map<String, Long> bloodGroupDistribution;

    public PatientReportDTO(
            long totalPatients,
            long activePatients,
            long otherStatuses,
            long upcomingAppointments,
            long newPatients,
            Map<String, Long> genderDistribution,
            Map<String, Long> bloodGroupDistribution) {

        this.totalPatients = totalPatients;
        this.activePatients = activePatients;
        this.otherStatuses = otherStatuses;
        this.upcomingAppointments = upcomingAppointments;
        this.newPatients = newPatients;
        this.genderDistribution = genderDistribution;
        this.bloodGroupDistribution = bloodGroupDistribution;
    }

    public long getTotalPatients() {
        return totalPatients;
    }

    public long getActivePatients() {
        return activePatients;
    }

    public long getOtherStatuses() {
        return otherStatuses;
    }

    public long getUpcomingAppointments() {
        return upcomingAppointments;
    }

    public long getNewPatients() {
        return newPatients;
    }

    public Map<String, Long> getGenderDistribution() {
        return genderDistribution;
    }

    public Map<String, Long> getBloodGroupDistribution() {
        return bloodGroupDistribution;
    }
}
