
package com.hospital.patientmanagement.service;

import com.hospital.patientmanagement.dto.PatientMapper;
import com.hospital.patientmanagement.dto.PatientRequestDTO;
import com.hospital.patientmanagement.dto.PatientResponseDTO;
import com.hospital.patientmanagement.entity.Patient;
import com.hospital.patientmanagement.exception.DuplicatePatientIdException;
import com.hospital.patientmanagement.exception.PatientNotFoundException;
import com.hospital.patientmanagement.repository.PatientRepository;
import com.hospital.patientmanagement.specification.PatientSpecification;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;

import com.hospital.patientmanagement.dto.PatientReportDTO;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class PatientService {

    private final PatientRepository patientRepository;

    public PatientService(PatientRepository patientRepository) {
        this.patientRepository = patientRepository;
    }

    // Add a new patient
    public PatientResponseDTO addPatient(PatientRequestDTO dto) {

        if (patientRepository.existsByPatientId(dto.getPatientId())) {
            throw new DuplicatePatientIdException(
                    "Patient ID " + dto.getPatientId() + " already exists"
            );
        }

        Patient patient = PatientMapper.toEntity(dto);
        patient.setRegistrationDate(LocalDateTime.now());

        Patient savedPatient = patientRepository.save(patient);

        return PatientMapper.toResponseDTO(savedPatient);
    }

    // Get patients with pagination and sorting
    public Page<PatientResponseDTO> getAllPatients(Pageable pageable) {

        return patientRepository.findAll(pageable)
                .map(PatientMapper::toResponseDTO);
    }

    // Search and filter patients
    public Page<PatientResponseDTO> filterPatients(
            String name,
            String gender,
            String bloodGroup,
            String doctorName,
            LocalDate appointmentDate,
            String status,
            Pageable pageable) {

        Specification<Patient> specification = Specification
                .where(PatientSpecification.hasName(name))
                .and(PatientSpecification.hasGender(gender))
                .and(PatientSpecification.hasBloodGroup(bloodGroup))
                .and(PatientSpecification.hasDoctorName(doctorName))
                .and(PatientSpecification.hasAppointmentDate(appointmentDate))
                .and(PatientSpecification.hasStatus(status));

        return patientRepository.findAll(specification, pageable)
                .map(PatientMapper::toResponseDTO);
    }

    // Get patient by ID
    public PatientResponseDTO getPatientById(Long id) {

        Patient patient = patientRepository.findById(id)
                .orElseThrow(() ->
                        new PatientNotFoundException(
                                "Patient with ID " + id + " not found"
                        )
                );

        return PatientMapper.toResponseDTO(patient);
    }

    // Update patient
    public PatientResponseDTO updatePatient(
            Long id, PatientRequestDTO dto) {

        Patient existingPatient = patientRepository.findById(id)
                .orElseThrow(() ->
                        new PatientNotFoundException(
                                "Patient with ID " + id + " not found"
                        )
                );

        if (patientRepository.existsByPatientIdAndIdNot(
                dto.getPatientId(), id)) {

            throw new DuplicatePatientIdException(
                    "Patient ID " + dto.getPatientId() + " already exists"
            );
        }

        Patient updatedPatient = PatientMapper.toEntity(dto);

        existingPatient.setPatientId(updatedPatient.getPatientId());
        existingPatient.setFirstName(updatedPatient.getFirstName());
        existingPatient.setLastName(updatedPatient.getLastName());
        existingPatient.setDateOfBirth(updatedPatient.getDateOfBirth());
        existingPatient.setGender(updatedPatient.getGender());
        existingPatient.setBloodGroup(updatedPatient.getBloodGroup());
        existingPatient.setHeightCm(updatedPatient.getHeightCm());
        existingPatient.setWeightKg(updatedPatient.getWeightKg());
        existingPatient.setPhone(updatedPatient.getPhone());
        existingPatient.setEmail(updatedPatient.getEmail());
        existingPatient.setAddress(updatedPatient.getAddress());
        existingPatient.setGuardianName(updatedPatient.getGuardianName());
        existingPatient.setGuardianPhone(updatedPatient.getGuardianPhone());
        existingPatient.setStatus(updatedPatient.getStatus());
        existingPatient.setChiefComplaint(updatedPatient.getChiefComplaint());
        existingPatient.setDoctorName(updatedPatient.getDoctorName());
        existingPatient.setAppointmentDate(updatedPatient.getAppointmentDate());

        Patient savedPatient = patientRepository.save(existingPatient);

        return PatientMapper.toResponseDTO(savedPatient);
    }
    

public PatientReportDTO getPatientReport() {

    // Fetch ALL patients, without pagination
    var patients = patientRepository.findAll();

    long totalPatients = patients.size();

    long activePatients = patients.stream()
            .filter(patient -> patient.getStatus() != null
                    && patient.getStatus().equalsIgnoreCase("Active"))
            .count();

    long otherStatuses = totalPatients - activePatients;

    long upcomingAppointments = patients.stream()
            .filter(patient -> patient.getAppointmentDate() != null)
            .filter(patient -> !patient.getAppointmentDate()
                    .isBefore(LocalDate.now()))
            .count();
    
    long newPatients = patients.stream()
            .filter(patient -> patient.getRegistrationDate() != null)
            .filter(patient -> !patient.getRegistrationDate()
                    .isBefore(LocalDateTime.now().minusDays(7)))
            .count();

    Map<String, Long> genderDistribution = patients.stream()
            .filter(patient -> patient.getGender() != null
                    && !patient.getGender().isBlank())
            .collect(Collectors.groupingBy(
                    patient -> patient.getGender().trim(),
                    Collectors.counting()
            ));

    Map<String, Long> bloodGroupDistribution = patients.stream()
            .filter(patient -> patient.getBloodGroup() != null
                    && !patient.getBloodGroup().isBlank())
            .collect(Collectors.groupingBy(
                    patient -> patient.getBloodGroup().trim().toUpperCase(),
                    Collectors.counting()
            ));

    return new PatientReportDTO(
            totalPatients,
            activePatients,
            otherStatuses,
            upcomingAppointments,
            newPatients,
            genderDistribution,
            bloodGroupDistribution
    );
}


    // Delete patient
    public void deletePatient(Long id) {

        if (!patientRepository.existsById(id)) {
            throw new PatientNotFoundException(
                    "Patient with ID " + id + " not found"
            );
        }

        patientRepository.deleteById(id);
    }
}
