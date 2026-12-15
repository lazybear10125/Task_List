package com.tasktodo.backend.dto.pomodoro;

import java.time.Instant;

public record PomodoroSessionDto(
    String id,
    String mode,
    int durationMinutes,
    int durationSeconds,
    String taskId,
    String taskTitle,
    String dateKey,
    Instant completedAt
) {}
