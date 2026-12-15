package com.tasktodo.backend.dto.common;

import java.time.Instant;

public record ApiResponse<T>(
    boolean success,
    T data,
    ApiErrorResponse error,
    Instant timestamp
) {
  public static <T> ApiResponse<T> ok(T data) {
    return new ApiResponse<>(true, data, null, Instant.now());
  }

  public static <T> ApiResponse<T> error(ApiErrorResponse error) {
    return new ApiResponse<>(false, null, error, Instant.now());
  }
}
