package com.hospital.patientmanagement.specification;

import com.hospital.patientmanagement.entity.Patient;
import org.springframework.data.jpa.domain.Specification;

import java.time.LocalDate;

public class PatientSpecification {


		public static Specification<Patient> hasName(String name) {
		    return (root, query, criteriaBuilder) -> {
		
		        if (name == null || name.isBlank()) {
		            return null;
		        }
		
		        String searchTerm = "%" + name.trim().toLowerCase() + "%";
		
		        return criteriaBuilder.or(
		                criteriaBuilder.like(
		                        criteriaBuilder.lower(root.get("firstName")),
		                        searchTerm
		                ),
		                criteriaBuilder.like(
		                        criteriaBuilder.lower(root.get("lastName")),
		                        searchTerm
		                ),
		                criteriaBuilder.like(
		                        criteriaBuilder.lower(root.get("patientId")),
		                        searchTerm
		                )
		        );
		    };
}


    public static Specification<Patient> hasGender(String gender) {
        return (root, query, criteriaBuilder) -> {

            if (gender == null || gender.isBlank()) {
                return null;
            }

            return criteriaBuilder.equal(
                    criteriaBuilder.lower(root.get("gender")),
                    gender.toLowerCase()
            );
        };
    }

    public static Specification<Patient> hasBloodGroup(String bloodGroup) {
        return (root, query, criteriaBuilder) -> {

            if (bloodGroup == null || bloodGroup.isBlank()) {
                return null;
            }

            return criteriaBuilder.equal(
                    criteriaBuilder.lower(root.get("bloodGroup")),
                    bloodGroup.toLowerCase()
            );
        };
    }

    public static Specification<Patient> hasStatus(String status) {
        return (root, query, criteriaBuilder) -> {

            if (status == null || status.isBlank()) {
                return null;
            }

            return criteriaBuilder.equal(
                    criteriaBuilder.lower(root.get("status")),
                    status.toLowerCase()
            );
        };
    }

    public static Specification<Patient> hasDoctorName(String doctorName) {
        return (root, query, criteriaBuilder) -> {

            if (doctorName == null || doctorName.isBlank()) {
                return null;
            }

            return criteriaBuilder.like(
                    criteriaBuilder.lower(root.get("doctorName")),
                    "%" + doctorName.toLowerCase() + "%"
            );
        };
    }

    public static Specification<Patient> hasAppointmentDate(LocalDate appointmentDate) {
        return (root, query, criteriaBuilder) -> {

            if (appointmentDate == null) {
                return null;
            }

            return criteriaBuilder.equal(
                    root.get("appointmentDate"),
                    appointmentDate
            );
        };
    }
}