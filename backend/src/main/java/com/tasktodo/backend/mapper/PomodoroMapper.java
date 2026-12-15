package com.tasktodo.backend.mapper;

import com.tasktodo.backend.dto.pomodoro.PomodoroSessionDto;
import com.tasktodo.backend.entity.PomodoroSessionEntity;
import org.springframework.stereotype.Component;

@Component
public class PomodoroMapper {

  public PomodoroSessionDto toDto(PomodoroSessionEntity entity) {
    return new PomodoroSessionDto(
        entity.getId(),
        entity.getMode(),
        entity.getDurationMinutes(),
        entity.getDurationSeconds(),
        entity.getTask() == null ? null : entity.getTask().getId(),
        entity.getTaskTitleSnapshot(),
        entity.getDateKey(),
        entity.getCompletedAt()
    );
  }
}
