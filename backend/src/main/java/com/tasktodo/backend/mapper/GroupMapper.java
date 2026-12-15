package com.tasktodo.backend.mapper;

import com.tasktodo.backend.dto.group.GroupDto;
import com.tasktodo.backend.dto.task.TaskDto;
import com.tasktodo.backend.entity.GroupEntity;
import java.util.List;
import org.springframework.stereotype.Component;

@Component
public class GroupMapper {

  private final TaskMapper taskMapper;

  public GroupMapper(TaskMapper taskMapper) {
    this.taskMapper = taskMapper;
  }

  public GroupDto toDto(GroupEntity entity, boolean includeTasks) {
    List<TaskDto> tasks = includeTasks && entity.getTasks() != null
        ? entity.getTasks().stream().map(taskMapper::toDto).toList()
        : List.of();

    return new GroupDto(
        entity.getId(),
        entity.getTitle(),
        entity.getType(),
        entity.getPosition() == null ? 0 : entity.getPosition(),
        entity.getVersion(),
        entity.getCreatedAt(),
        entity.getUpdatedAt(),
        tasks
    );
  }
}
