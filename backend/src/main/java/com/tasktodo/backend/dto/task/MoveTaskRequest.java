package com.tasktodo.backend.dto.task;

import jakarta.validation.constraints.NotBlank;

public record MoveTaskRequest(
    @NotBlank(message = "Target groupId is required")
    String targetGroupId,

    Integer position,
    Long version
) {}
