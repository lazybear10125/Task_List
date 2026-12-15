package com.tasktodo.backend.dto.auth;

import java.time.Instant;

public record UserDto(
    String id,
    String email,
    String displayName,
    Instant createdAt
) {}
