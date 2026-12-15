package com.tasktodo.backend.dto.filter;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record SaveFilterRequest(
    @NotBlank(message = "Filter name is required")
    @Size(max = 30, message = "Filter name must be at most 30 characters")
    String name,

    FilterConditionsDto conditions,
    Long version
) {}
