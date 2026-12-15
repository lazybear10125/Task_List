package com.tasktodo.backend.dto.group;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CreateGroupRequest(
    @NotBlank(message = "Group title is required")
    @Size(max = 20, message = "Group name must be at most 20 characters")
    String title,

    @Size(max = 60, message = "Group type must be at most 60 characters")
    String type
) {}
