
package com.hospital.patientmanagement.dto;

import com.hospital.patientmanagement.entity.Patient;

public class PatientMapper {

    // Convert Request DTO into Patient Entity
    public static Patient toEntity(PatientRequestDTO dto) {

        Patient patient = new Patient();

        patient.setPatientId(dto.getPatientId());
        patient.setFirstName(dto.getFirstName());
        patient.setLastName(dto.getLastName());
        patient.setDateOfBirth(dto.getDateOfBirth());
        patient.setGender(dto.getGender());
        patient.setBloodGroup(dto.getBloodGroup());
        patient.setHeightCm(dto.getHeightCm());
        patient.setWeightKg(dto.getWeightKg());
        patient.setPhone(dto.getPhone());
        patient.setEmail(dto.getEmail());
        patient.setAddress(dto.getAddress());
        patient.setGuardianName(dto.getGuardianName());
        patient.setGuardianPhone(dto.getGuardianPhone());
        patient.setStatus(dto.getStatus());
        patient.setChiefComplaint(dto.getChiefComplaint());
        patient.setDoctorName(dto.getDoctorName());
        patient.setAppointmentDate(dto.getAppointmentDate());

        return patient;
    }

    // Convert Patient Entity into Response DTO
    public static PatientResponseDTO toResponseDTO(Patient patient) {

        PatientResponseDTO dto = new PatientResponseDTO();

        dto.setId(patient.getId());
        dto.setPatientId(patient.getPatientId());
        dto.setFirstName(patient.getFirstName());
        dto.setLastName(patient.getLastName());
        dto.setDateOfBirth(patient.getDateOfBirth());
        dto.setGender(patient.getGender());
        dto.setBloodGroup(patient.getBloodGroup());
        dto.setHeightCm(patient.getHeightCm());
        dto.setWeightKg(patient.getWeightKg());
        dto.setPhone(patient.getPhone());
        dto.setEmail(patient.getEmail());
        dto.setAddress(patient.getAddress());
        dto.setGuardianName(patient.getGuardianName());
        dto.setGuardianPhone(patient.getGuardianPhone());
        dto.setRegistrationDate(patient.getRegistrationDate());
        dto.setStatus(patient.getStatus());
        dto.setChiefComplaint(patient.getChiefComplaint());
        dto.setDoctorName(patient.getDoctorName());
        dto.setAppointmentDate(patient.getAppointmentDate());

        return dto;
    }
}
