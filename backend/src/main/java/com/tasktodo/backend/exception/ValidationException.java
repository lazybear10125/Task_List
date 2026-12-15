package com.tasktodo.backend.exception;

import java.util.Map;
import org.springframework.http.HttpStatus;

public class ValidationException extends ApiException {

  public ValidationException(String message) {
    super(HttpStatus.UNPROCESSABLE_ENTITY, "VALIDATION_ERROR", message);
  }

  public ValidationException(String message, Map<String, String> fieldErrors) {
    super(HttpStatus.UNPROCESSABLE_ENTITY, "VALIDATION_ERROR", message, fieldErrors);
  }
}
