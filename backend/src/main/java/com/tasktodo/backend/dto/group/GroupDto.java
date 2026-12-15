package com.tasktodo.backend.dto.group;

import com.tasktodo.backend.dto.task.TaskDto;
import java.time.Instant;
import java.util.List;

public record GroupDto(
    String id,
    String title,
    String type,
    int position,
    Long version,
    Instant createdAt,
    Instant updatedAt,
    List<TaskDto> tasks
) {}
