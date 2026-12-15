package com.tasktodo.backend.dto.habit;

import jakarta.validation.constraints.NotNull;

public record ToggleHabitLogRequest(
    @NotNull(message = "completed flag is required")
    Boolean completed
) {}
