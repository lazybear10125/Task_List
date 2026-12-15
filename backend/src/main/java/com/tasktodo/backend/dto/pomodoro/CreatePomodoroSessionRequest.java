package com.tasktodo.backend.dto.pomodoro;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import java.time.Instant;

public record CreatePomodoroSessionRequest(
    @NotBlank(message = "Mode is required")
    @Pattern(
        regexp = "^(focus|shortBreak|longBreak)$",
        message = "Mode must be focus, shortBreak, or longBreak"
    )
    String mode,

    @NotNull(message = "durationMinutes is required")
    @Min(value = 1, message = "durationMinutes must be >= 1")
    Integer durationMinutes,

    @NotNull(message = "durationSeconds is required")
    @Min(value = 1, message = "durationSeconds must be >= 1")
    Integer durationSeconds,

    String taskId,

    @NotBlank(message = "dateKey is required")
    @Pattern(regexp = "^[0-9]{4}-[0-9]{2}-[0-9]{2}$", message = "dateKey must use YYYY-MM-DD")
    String dateKey,

    Instant completedAt
) {}
