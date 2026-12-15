package com.tasktodo.backend.mapper;

import com.tasktodo.backend.dto.task.SubtaskDto;
import com.tasktodo.backend.dto.task.TaskDto;
import com.tasktodo.backend.entity.SubtaskEntity;
import com.tasktodo.backend.entity.TagEntity;
import com.tasktodo.backend.entity.TaskEntity;
import java.util.Comparator;
import java.util.List;
import org.springframework.stereotype.Component;

@Component
public class TaskMapper {

  public SubtaskDto toSubtaskDto(SubtaskEntity entity) {
    return new SubtaskDto(
        entity.getId(),
        entity.getTitle(),
        entity.isCompleted(),
        entity.getPosition() == null ? 0 : entity.getPosition()
    );
  }

  public TaskDto toDto(TaskEntity entity) {
    List<String> tagIds = entity.getTags() == null
        ? List.of()
        : entity.getTags().stream()
            .map(TagEntity::getId)
            .sorted()
            .toList();

    List<SubtaskDto> subtasks = entity.getSubtasks() == null
        ? List.of()
        : entity.getSubtasks().stream()
            .sorted(Comparator.comparingInt(s -> s.getPosition() == null ? 0 : s.getPosition()))
            .map(this::toSubtaskDto)
            .toList();

    return new TaskDto(
        entity.getId(),
        entity.getGroup().getId(),
        entity.getTitle(),
        entity.getDescription(),
        entity.getPriority(),
        entity.getStartDate() == null ? "" : entity.getStartDate(),
        entity.getDueDate() == null ? "" : entity.getDueDate(),
        tagIds,
        subtasks,
        entity.isPinned(),
        entity.isInInbox(),
        entity.isImportant(),
        entity.isUrgent(),
        entity.isCompleted(),
        entity.getCompletedAt(),
        entity.getPosition() == null ? 0 : entity.getPosition(),
        entity.getVersion(),
        entity.getCreatedAt(),
        entity.getUpdatedAt()
    );
  }
}
