package com.tasktodo.backend.dto.task;

import jakarta.validation.constraints.Pattern;
import java.util.List;

public record PatchTaskRequest(
    String groupId,

    @Pattern(regexp = "^(none|low|medium|high)$", message = "Priority must be none, low, medium, or high")
    String priority,

    @Pattern(regexp = "^$|^[0-9]{4}-[0-9]{2}-[0-9]{2}$", message = "startDate must use YYYY-MM-DD")
    String startDate,

    @Pattern(regexp = "^$|^[0-9]{4}-[0-9]{2}-[0-9]{2}$", message = "dueDate must use YYYY-MM-DD")
    String dueDate,

    Boolean clearStartDate,
    Boolean clearDueDate,
    List<String> tagIds,
    Boolean pinned,
    Boolean inInbox,
    Boolean isImportant,
    Boolean isUrgent,
    Boolean completed,
    Long version
) {}
