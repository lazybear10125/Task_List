package com.tasktodo.backend.service;

import com.tasktodo.backend.dto.common.PagedResponse;
import com.tasktodo.backend.dto.pomodoro.CreatePomodoroSessionRequest;
import com.tasktodo.backend.dto.pomodoro.PomodoroSessionDto;
import com.tasktodo.backend.entity.PomodoroSessionEntity;
import com.tasktodo.backend.entity.TaskEntity;
import com.tasktodo.backend.entity.UserEntity;
import com.tasktodo.backend.exception.ValidationException;
import com.tasktodo.backend.mapper.PomodoroMapper;
import com.tasktodo.backend.repository.PomodoroSessionRepository;
import com.tasktodo.backend.repository.TaskRepository;
import java.time.Clock;
import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.Map;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PomodoroService {

  private final PomodoroSessionRepository sessionRepository;
  private final TaskRepository taskRepository;
  private final ResourceGuard guard;
  private final PomodoroMapper pomodoroMapper;
  private final Clock clock;

  public PomodoroService(
      PomodoroSessionRepository sessionRepository,
      TaskRepository taskRepository,
      ResourceGuard guard,
      PomodoroMapper pomodoroMapper,
      Clock clock
  ) {
    this.sessionRepository = sessionRepository;
    this.taskRepository = taskRepository;
    this.guard = guard;
    this.pomodoroMapper = pomodoroMapper;
    this.clock = clock;
  }

  @Transactional(readOnly = true)
  public PagedResponse<PomodoroSessionDto> getSessions(
      String userId,
      String from,
      String to,
      int page,
      int size
  ) {
    String normalizedFrom = validateOptionalDate(from, "from");
    String normalizedTo = validateOptionalDate(to, "to");
    int safePage = Math.max(0, page);
    int safeSize = Math.min(100, Math.max(1, size));

    Page<PomodoroSessionDto> result = sessionRepository
        .findByUserIdAndDateRange(
            userId,
            normalizedFrom,
            normalizedTo,
            PageRequest.of(safePage, safeSize)
        )
        .map(pomodoroMapper::toDto);

    return PagedResponse.from(result);
  }

  @Transactional
  public PomodoroSessionDto createSession(String userId, CreatePomodoroSessionRequest request) {
    UserEntity user = guard.requireUser(userId);
    LocalDate.parse(request.dateKey());

    TaskEntity linkedTask = null;
    String titleSnapshot = "";
    if (request.taskId() != null && !request.taskId().isBlank()) {
      linkedTask = guard.requireOwned(
          taskRepository.findById(request.taskId()),
          t -> t.getUser().getId(),
          userId,
          "Task"
      );
      titleSnapshot = linkedTask.getTitle();
    }

    PomodoroSessionEntity entity = new PomodoroSessionEntity();
    entity.setUser(user);
    entity.setTask(linkedTask);
    entity.setTaskTitleSnapshot(titleSnapshot);
    entity.setMode(request.mode());
    entity.setDurationMinutes(request.durationMinutes());
    entity.setDurationSeconds(request.durationSeconds());
    entity.setDateKey(request.dateKey());
    entity.setCompletedAt(
        request.completedAt() == null ? clock.instant() : request.completedAt()
    );

    return pomodoroMapper.toDto(sessionRepository.saveAndFlush(entity));
  }

  private String validateOptionalDate(String value, String field) {
    if (value == null || value.isBlank()) {
      return null;
    }
    try {
      return LocalDate.parse(value.trim()).toString();
    } catch (DateTimeParseException ex) {
      throw new ValidationException(
          "Invalid date filter",
          Map.of(field, "Must use YYYY-MM-DD")
      );
    }
  }
}
