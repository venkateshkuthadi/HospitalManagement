package com.hospital.patientmanagement.exception;

import org.springframework.http.HttpStatus;

import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

import java.util.HashMap;
import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {

    // Handle validation errors
    @ExceptionHandler(MethodArgumentNotValidException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public Map<String, Object> handleValidationErrors(
            MethodArgumentNotValidException exception) {

        Map<String, String> errors = new HashMap<>();

        exception.getBindingResult()
                .getFieldErrors()
                .forEach(error ->
                        errors.put(error.getField(), error.getDefaultMessage())
                );

        Map<String, Object> response = new HashMap<>();

        response.put("status", 400);
        response.put("error", "Validation failed");
        response.put("errors", errors);

        return response;
    }

    // Handle patient not found errors
    @ExceptionHandler(PatientNotFoundException.class)
    @ResponseStatus(HttpStatus.NOT_FOUND)
    public Map<String, Object> handlePatientNotFound(
            PatientNotFoundException exception) {

        Map<String, Object> response = new HashMap<>();

        response.put("status", 404);
        response.put("error", "Patient not found");
        response.put("message", exception.getMessage());

        return response;
    }
    
    // Handle duplicate patient ID errors
    @ExceptionHandler(DuplicatePatientIdException.class)
    @ResponseStatus(HttpStatus.CONFLICT)
    public Map<String, Object> handleDuplicatePatientId(
            DuplicatePatientIdException exception) {

        Map<String, Object> response = new HashMap<>();

        response.put("status", 409);
        response.put("error", "Duplicate patient ID");
        response.put("message", exception.getMessage());

        return response;
    }
    
    // Handle invalid pagination errors
    @ExceptionHandler(InvalidPaginationException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public Map<String, Object> handleInvalidPagination(
            InvalidPaginationException exception) {

        Map<String, Object> response = new HashMap<>();

        response.put("status", 400);
        response.put("error", "Invalid pagination");
        response.put("message", exception.getMessage());

        return response;
    }
    
    // Handle invalid sorting field errors
    @ExceptionHandler(InvalidSortFieldException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public Map<String, Object> handleInvalidSortField(
            InvalidSortFieldException exception) {

        Map<String, Object> response = new HashMap<>();

        response.put("status", 400);
        response.put("error", "Invalid sorting field");
        response.put("message", exception.getMessage());

        return response;
    }
    
    @ExceptionHandler({
        MethodArgumentTypeMismatchException.class,
        org.springframework.http.converter.HttpMessageNotReadableException.class
	})
	@ResponseStatus(HttpStatus.BAD_REQUEST)
	public Map<String, Object> handleInvalidRequestParameters(
	        Exception exception) {
	
	    Map<String, Object> response = new HashMap<>();
	
	    response.put("status", 400);
	    response.put("error", "Invalid request parameter");
	
	    if (exception instanceof MethodArgumentTypeMismatchException mismatchException
	            && "appointmentDate".equals(mismatchException.getName())) {
	
	        response.put(
	                "message",
	                "Invalid appointment date. Use format YYYY-MM-DD"
	        );
	
	    } else {
	        response.put(
	                "message",
	                "One or more request parameters have an invalid value"
	        );
	    }
	
	    return response;
	}
    
    // Handle unexpected server errors
    @ExceptionHandler(Exception.class)
    @ResponseStatus(HttpStatus.INTERNAL_SERVER_ERROR)
    public Map<String, Object> handleGeneralException(Exception exception) {

        Map<String, Object> response = new HashMap<>();

        response.put("status", 500);
        response.put("error", "Internal Server Error");
        response.put("message", "Something went wrong. Please try again later.");

        return response;
    }
}