package com.tasktodo.backend.exception;

import com.tasktodo.backend.dto.common.ApiErrorResponse;
import com.tasktodo.backend.dto.common.ApiResponse;
import jakarta.persistence.OptimisticLockException;
import jakarta.persistence.PersistenceException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.ConstraintViolationException;
import java.time.Instant;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataAccessException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.orm.ObjectOptimisticLockingFailureException;
import org.springframework.orm.jpa.JpaSystemException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.HandlerMethodValidationException;

@RestControllerAdvice
public class GlobalExceptionHandler {

  private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

  @ExceptionHandler(ApiException.class)
  public ResponseEntity<ApiResponse<Void>> handleApiException(
      ApiException ex,
      HttpServletRequest request
  ) {
    return buildError(ex.getStatus(), ex.getCode(), ex.getMessage(), ex.getFieldErrors(), request);
  }

  @ExceptionHandler(MethodArgumentNotValidException.class)
  public ResponseEntity<ApiResponse<Void>> handleMethodArgumentNotValid(
      MethodArgumentNotValidException ex,
      HttpServletRequest request
  ) {
    Map<String, String> fieldErrors = new LinkedHashMap<>();
    for (FieldError err : ex.getBindingResult().getFieldErrors()) {
      fieldErrors.putIfAbsent(err.getField(), err.getDefaultMessage());
    }
    return buildError(
        HttpStatus.UNPROCESSABLE_ENTITY,
        "VALIDATION_ERROR",
        "Validation failed for submitted request",
        fieldErrors,
        request
    );
  }

  @ExceptionHandler(ConstraintViolationException.class)
  public ResponseEntity<ApiResponse<Void>> handleConstraintViolation(
      ConstraintViolationException ex,
      HttpServletRequest request
  ) {
    Map<String, String> fieldErrors = new LinkedHashMap<>();
    ex.getConstraintViolations().forEach(v ->
        fieldErrors.putIfAbsent(String.valueOf(v.getPropertyPath()), v.getMessage())
    );
    return buildError(
        HttpStatus.UNPROCESSABLE_ENTITY,
        "VALIDATION_ERROR",
        "Constraint validation failed",
        fieldErrors,
        request
    );
  }

  @ExceptionHandler(HandlerMethodValidationException.class)
  public ResponseEntity<ApiResponse<Void>> handleMethodValidation(
      HandlerMethodValidationException ex,
      HttpServletRequest request
  ) {
    return buildError(
        HttpStatus.UNPROCESSABLE_ENTITY,
        "VALIDATION_ERROR",
        "Invalid request parameters",
        Collections.emptyMap(),
        request
    );
  }

  @ExceptionHandler(HttpMessageNotReadableException.class)
  public ResponseEntity<ApiResponse<Void>> handleUnreadableBody(
      HttpMessageNotReadableException ex,
      HttpServletRequest request
  ) {
    return buildError(
        HttpStatus.UNPROCESSABLE_ENTITY,
        "VALIDATION_ERROR",
        "Malformed or unreadable request payload",
        Collections.emptyMap(),
        request
    );
  }

  @ExceptionHandler({
      ObjectOptimisticLockingFailureException.class,
      OptimisticLockException.class
  })
  public ResponseEntity<ApiResponse<Void>> handleOptimisticLock(
      Exception ex,
      HttpServletRequest request
  ) {
    return buildError(
        HttpStatus.CONFLICT,
        "VERSION_CONFLICT",
        "Resource was modified concurrently. Please refresh and retry.",
        Collections.emptyMap(),
        request
    );
  }

  @ExceptionHandler(DataIntegrityViolationException.class)
  public ResponseEntity<ApiResponse<Void>> handleDataIntegrity(
      DataIntegrityViolationException ex,
      HttpServletRequest request
  ) {
    return buildError(
        HttpStatus.CONFLICT,
        "CONFLICT",
        "Operation conflicts with existing data constraints.",
        Collections.emptyMap(),
        request
    );
  }

  @ExceptionHandler({JpaSystemException.class, PersistenceException.class, DataAccessException.class})
  public ResponseEntity<ApiResponse<Void>> handlePersistenceConstraint(
      Exception ex,
      HttpServletRequest request
  ) {
    String rootDetails = collectMessages(ex);
    if (rootDetails.contains("UNIQUE constraint failed")
        || rootDetails.contains("SQLITE_CONSTRAINT_UNIQUE")
        || rootDetails.contains("SQLITE_CONSTRAINT_PRIMARYKEY")) {
      return buildError(
          HttpStatus.CONFLICT,
          "CONFLICT",
          "Operation conflicts with existing data constraints.",
          Collections.emptyMap(),
          request
      );
    }
    if (rootDetails.contains("CHECK constraint failed")
        || rootDetails.contains("SQLITE_CONSTRAINT_CHECK")) {
      return buildError(
          HttpStatus.UNPROCESSABLE_ENTITY,
          "VALIDATION_ERROR",
          "Submitted values violate data integrity rules.",
          Collections.emptyMap(),
          request
      );
    }
    log.error("Database exception on {}", request.getRequestURI(), ex);
    return buildError(
        HttpStatus.INTERNAL_SERVER_ERROR,
        "SERVER_ERROR",
        "An unexpected internal error occurred.",
        Collections.emptyMap(),
        request
    );
  }

  private String collectMessages(Throwable ex) {
    StringBuilder sb = new StringBuilder();
    Throwable current = ex;
    int depth = 0;
    while (current != null && depth < 8) {
      if (current.getMessage() != null) {
        sb.append(current.getMessage()).append(' ');
      }
      current = current.getCause();
      depth++;
    }
    return sb.toString();
  }

  @ExceptionHandler(AuthenticationException.class)
  public ResponseEntity<ApiResponse<Void>> handleAuth(
      AuthenticationException ex,
      HttpServletRequest request
  ) {
    return buildError(
        HttpStatus.UNAUTHORIZED,
        "UNAUTHORIZED",
        "Authentication required or invalid credentials.",
        Collections.emptyMap(),
        request
    );
  }

  @ExceptionHandler(AccessDeniedException.class)
  public ResponseEntity<ApiResponse<Void>> handleAccessDenied(
      AccessDeniedException ex,
      HttpServletRequest request
  ) {
    return buildError(
        HttpStatus.FORBIDDEN,
        "FORBIDDEN",
        "You do not have permission to perform this action.",
        Collections.emptyMap(),
        request
    );
  }

  @ExceptionHandler(Exception.class)
  public ResponseEntity<ApiResponse<Void>> handleUnhandled(
      Exception ex,
      HttpServletRequest request
  ) {
    log.error("Unhandled exception on {}", request.getRequestURI(), ex);
    return buildError(
        HttpStatus.INTERNAL_SERVER_ERROR,
        "SERVER_ERROR",
        "An unexpected internal error occurred.",
        Collections.emptyMap(),
        request
    );
  }

  private ResponseEntity<ApiResponse<Void>> buildError(
      HttpStatus status,
      String code,
      String message,
      Map<String, String> fieldErrors,
      HttpServletRequest request
  ) {
    ApiErrorResponse payload = new ApiErrorResponse(
        status.value(),
        code,
        message,
        fieldErrors == null ? Collections.emptyMap() : fieldErrors,
        request.getRequestURI(),
        Instant.now()
    );
    return ResponseEntity.status(status).body(ApiResponse.error(payload));
  }
}
