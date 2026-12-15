package com.tasktodo.backend.dto.habit;

import java.time.Instant;
import java.util.List;

public record HabitDto(
    String id,
    String name,
    String description,
    String goal,
    String frequency,
    List<Integer> daysOfWeek,
    String color,
    String createdAt,
    List<String> completedDates,
    Long version,
    Instant updatedAt
) {}
