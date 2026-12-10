
package com.hospital.patientmanagement.controller;

import com.hospital.patientmanagement.dto.PatientRequestDTO;
import com.hospital.patientmanagement.dto.PatientResponseDTO;
import com.hospital.patientmanagement.exception.InvalidPaginationException;
import com.hospital.patientmanagement.exception.InvalidSortFieldException;
import com.hospital.patientmanagement.service.PatientService;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.web.bind.annotation.*;
import com.hospital.patientmanagement.dto.PatientReportDTO;

import jakarta.validation.Valid;

import java.time.LocalDate;

@CrossOrigin(origins = "http://localhost:5173")
@RestController
@RequestMapping("/api/patients")
public class PatientController {

    private final PatientService patientService;

    public PatientController(PatientService patientService) {
        this.patientService = patientService;
    }

    // Add a new patient
    @PostMapping
    public PatientResponseDTO addPatient(
            @Valid @RequestBody PatientRequestDTO patientDTO) {

        return patientService.addPatient(patientDTO);
    }

    // Get patients with pagination and sorting
    @GetMapping
    public Page<PatientResponseDTO> getAllPatients(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "asc") String direction) {

        validatePagination(page, size);
        validateSortField(sortBy);

        Pageable pageable = createPageable(page, size, sortBy, direction);

        return patientService.getAllPatients(pageable);
    }

    // Search and filter patients
    @GetMapping("/filter")
    public Page<PatientResponseDTO> filterPatients(
            @RequestParam(required = false) String name,
            @RequestParam(required = false) String gender,
            @RequestParam(required = false) String bloodGroup,
            @RequestParam(required = false) String doctorName,
            @RequestParam(required = false) LocalDate appointmentDate,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "asc") String direction) {

        validatePagination(page, size);
        validateSortField(sortBy);

        Pageable pageable = createPageable(page, size, sortBy, direction);

        return patientService.filterPatients(
                name,
                gender,
                bloodGroup,
                doctorName,
                appointmentDate,
                status,
                pageable
        );
    }
    

	@GetMapping("/reports/summary")
	public PatientReportDTO getPatientReport() {
	    return patientService.getPatientReport();
	}


    // Get patient by ID
    @GetMapping("/{id}")
    public PatientResponseDTO getPatientById(@PathVariable Long id) {
        return patientService.getPatientById(id);
    }

    // Update patient
    @PutMapping("/{id}")
    public PatientResponseDTO updatePatient(
            @PathVariable Long id,
            @Valid @RequestBody PatientRequestDTO patientDTO) {

        return patientService.updatePatient(id, patientDTO);
    }

    // Delete patient
    @DeleteMapping("/{id}")
    public String deletePatient(@PathVariable Long id) {

        patientService.deletePatient(id);

        return "Patient deleted successfully";
    }

    // Validate pagination
    private void validatePagination(int page, int size) {

        if (page < 0) {
            throw new InvalidPaginationException(
                    "Page number cannot be negative"
            );
        }

        if (size <= 0) {
            throw new InvalidPaginationException(
                    "Page size must be greater than zero"
            );
        }
    }

    // Create pagination and sorting configuration
    private Pageable createPageable(
            int page, int size, String sortBy, String direction) {

        if (!direction.equalsIgnoreCase("asc")
                && !direction.equalsIgnoreCase("desc")) {

            throw new InvalidSortFieldException(
                    "Sort direction must be 'asc' or 'desc'"
            );
        }

        Sort.Direction sortDirection =
                direction.equalsIgnoreCase("desc")
                        ? Sort.Direction.DESC
                        : Sort.Direction.ASC;

        return PageRequest.of(
                page,
                size,
                Sort.by(sortDirection, sortBy)
        );
    }

    // Validate allowed sorting fields
    private void validateSortField(String sortBy) {

        if (sortBy == null || sortBy.isBlank()) {
            throw new InvalidSortFieldException(
                    "Sort field cannot be empty"
            );
        }

        switch (sortBy) {

            case "id":
            case "patientId":
            case "firstName":
            case "lastName":
            case "dateOfBirth":
            case "gender":
            case "bloodGroup":
            case "heightCm":
            case "weightKg":
            case "phone":
            case "email":
            case "registrationDate":
            case "status":
            case "chiefComplaint":
            case "doctorName":
            case "appointmentDate":
                break;

            default:
                throw new InvalidSortFieldException(
                        "Cannot sort patients by '" + sortBy + "'"
                );
        }
    }
}
