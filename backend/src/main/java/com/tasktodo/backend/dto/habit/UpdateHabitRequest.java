package com.tasktodo.backend.dto.habit;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.util.List;

public record UpdateHabitRequest(
    @NotBlank(message = "Habit name is required")
    @Size(max = 40, message = "Habit name must be at most 40 characters")
    String name,

    @Size(max = 120, message = "Description must be at most 120 characters")
    String description,

    @Size(max = 40, message = "Goal must be at most 40 characters")
    String goal,

    @Pattern(regexp = "^(daily|custom)?$", message = "Frequency must be daily or custom")
    String frequency,

    List<Integer> daysOfWeek,

    @Pattern(regexp = "^#[0-9a-fA-F]{6}$", message = "Color must be a valid hex value")
    String color,

    Long version
) {}
