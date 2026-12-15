package com.tasktodo.backend.dto.tag;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record UpdateTagRequest(
    @NotBlank(message = "Tag name is required")
    @Size(max = 20, message = "Tag name must be at most 20 characters")
    String name,

    @NotBlank(message = "Tag color is required")
    @Pattern(regexp = "^#[0-9a-fA-F]{6}$", message = "Color must be a valid hex value")
    String color,

    Long version
) {}
