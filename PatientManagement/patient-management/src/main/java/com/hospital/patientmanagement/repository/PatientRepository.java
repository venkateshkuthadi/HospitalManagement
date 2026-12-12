package com.hospital.patientmanagement.repository;

import com.hospital.patientmanagement.entity.Patient;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface PatientRepository
        extends JpaRepository<Patient, Long>, JpaSpecificationExecutor<Patient> {
	
	boolean existsByPatientId(String patientId);
	
	boolean existsByPatientIdAndIdNot(String patientId, Long id);

}