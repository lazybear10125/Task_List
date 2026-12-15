package com.tasktodo.backend.dto.habit;

public record HabitLogDto(
    String habitId,
    String dateKey,
    boolean completed
) {}
