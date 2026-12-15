package com.tasktodo.backend.dto.tag;

import java.time.Instant;

public record TagDto(
    String id,
    String name,
    String color,
    Long version,
    Instant createdAt,
    Instant updatedAt
) {}
