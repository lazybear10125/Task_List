package com.tasktodo.backend.dto.task;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record SubtaskInput(
    String id,

    @NotBlank(message = "Subtask title is required")
    @Size(max = 60, message = "Subtask must be at most 60 characters")
    String title,

    Boolean completed
) {}
