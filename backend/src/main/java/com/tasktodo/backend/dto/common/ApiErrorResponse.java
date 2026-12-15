package com.tasktodo.backend.dto.common;

import java.time.Instant;
import java.util.Map;

public record ApiErrorResponse(
    int status,
    String code,
    String message,
    Map<String, String> fieldErrors,
    String path,
    Instant timestamp
) {}
