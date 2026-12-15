package com.tasktodo.backend.dto.task;

import java.time.Instant;
import java.util.List;

public record TaskDto(
    String id,
    String groupId,
    String title,
    String description,
    String priority,
    String startDate,
    String dueDate,
    List<String> tagIds,
    List<SubtaskDto> subtasks,
    boolean pinned,
    boolean inInbox,
    boolean isImportant,
    boolean isUrgent,
    boolean completed,
    Instant completedAt,
    int position,
    Long version,
    Instant createdAt,
    Instant updatedAt
) {}
