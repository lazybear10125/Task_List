package com.tasktodo.backend.dto.filter;

import java.time.Instant;

public record CustomFilterDto(
    String id,
    String name,
    FilterConditionsDto conditions,
    Long version,
    Instant createdAt,
    Instant updatedAt
) {}
