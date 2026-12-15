package com.tasktodo.backend.dto.group;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UpdateGroupRequest(
    @NotBlank(message = "Group title is required")
    @Size(max = 20, message = "Group name must be at most 20 characters")
    String title,

    Long version
) {}
