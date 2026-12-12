package com.hospital.patientmanagement.exception;

public class DuplicatePatientIdException extends RuntimeException {

    public DuplicatePatientIdException(String message) {
        super(message);
    }
}