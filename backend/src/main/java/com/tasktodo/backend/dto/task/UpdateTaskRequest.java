package com.tasktodo.backend.dto.task;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.util.List;

public record UpdateTaskRequest(
    @NotBlank(message = "Group ID is required")
    String groupId,

    @NotBlank(message = "Title is required")
    @Size(max = 20, message = "Title must be at most 20 characters")
    String title,

    @NotBlank(message = "Description is required")
    @Size(max = 50, message = "Description must be at most 50 characters")
    String description,

    @Pattern(regexp = "^(none|low|medium|high)?$", message = "Priority must be none, low, medium, or high")
    String priority,

    @Pattern(regexp = "^$|^[0-9]{4}-[0-9]{2}-[0-9]{2}$", message = "startDate must use YYYY-MM-DD")
    String startDate,

    @Pattern(regexp = "^$|^[0-9]{4}-[0-9]{2}-[0-9]{2}$", message = "dueDate must use YYYY-MM-DD")
    String dueDate,

    List<String> tagIds,

    @Valid
    List<SubtaskInput> subtasks,

    Boolean pinned,
    Boolean inInbox,
    Boolean isImportant,
    Boolean isUrgent,
    Boolean completed,
    Long version
) {}
