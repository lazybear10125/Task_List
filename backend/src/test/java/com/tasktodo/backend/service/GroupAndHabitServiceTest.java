package com.tasktodo.backend.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.tasktodo.backend.dto.habit.CreateHabitRequest;
import com.tasktodo.backend.entity.GroupEntity;
import com.tasktodo.backend.entity.HabitEntity;
import com.tasktodo.backend.entity.HabitLogId;
import com.tasktodo.backend.entity.TaskEntity;
import com.tasktodo.backend.entity.UserEntity;
import com.tasktodo.backend.exception.ConflictException;
import com.tasktodo.backend.exception.ValidationException;
import com.tasktodo.backend.mapper.FilterMapper;
import com.tasktodo.backend.mapper.GroupMapper;
import com.tasktodo.backend.mapper.HabitMapper;
import com.tasktodo.backend.mapper.TaskMapper;
import com.tasktodo.backend.repository.CustomFilterRepository;
import com.tasktodo.backend.repository.GroupRepository;
import com.tasktodo.backend.repository.HabitLogRepository;
import com.tasktodo.backend.repository.HabitRepository;
import com.tasktodo.backend.repository.PomodoroSessionRepository;
import com.tasktodo.backend.repository.TaskRepository;
import com.tasktodo.backend.repository.UserRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class GroupAndHabitServiceTest {

  @Mock private GroupRepository groupRepository;
  @Mock private TaskRepository taskRepository;
  @Mock private CustomFilterRepository filterRepository;
  @Mock private PomodoroSessionRepository pomodoroSessionRepository;
  @Mock private HabitRepository habitRepository;
  @Mock private HabitLogRepository habitLogRepository;
  @Mock private UserRepository userRepository;

  private GroupService groupService;
  private HabitService habitService;
  private UserEntity userA;

  @BeforeEach
  void setUp() {
    ResourceGuard guard = new ResourceGuard(userRepository);
    ObjectMapper objectMapper = new ObjectMapper();
    Clock fixedClock = Clock.fixed(Instant.parse("2026-12-15T10:00:00Z"), ZoneOffset.UTC);

    groupService = new GroupService(
        groupRepository,
        taskRepository,
        filterRepository,
        pomodoroSessionRepository,
        guard,
        new GroupMapper(new TaskMapper()),
        new FilterMapper(objectMapper)
    );

    habitService = new HabitService(
        habitRepository,
        habitLogRepository,
        guard,
        new HabitMapper(objectMapper),
        fixedClock
    );

    userA = new UserEntity();
    userA.setId("user-a");
  }

  @Test
  void deleteNonEmptyGroupWithoutTargetOrForceThrowsConflict() {
    GroupEntity group = new GroupEntity();
    group.setId("g1");
    group.setUser(userA);

    TaskEntity task = new TaskEntity();
    task.setId("t1");
    task.setUser(userA);
    task.setGroup(group);

    when(groupRepository.findById("g1")).thenReturn(Optional.of(group));
    when(taskRepository.findAllByGroupId("g1")).thenReturn(List.of(task));

    assertThrows(
        ConflictException.class,
        () -> groupService.deleteGroup("user-a", "g1", null, false)
    );
    verify(groupRepository, never()).delete(any());
  }

  @Test
  void deleteNonEmptyGroupWithTargetMovesTasksBeforeDeleting() {
    GroupEntity source = new GroupEntity();
    source.setId("g1");
    source.setUser(userA);

    GroupEntity target = new GroupEntity();
    target.setId("g2");
    target.setUser(userA);

    TaskEntity task = new TaskEntity();
    task.setId("t1");
    task.setUser(userA);
    task.setGroup(source);

    when(groupRepository.findById("g1")).thenReturn(Optional.of(source));
    when(groupRepository.findById("g2")).thenReturn(Optional.of(target));
    when(taskRepository.findAllByGroupId("g1")).thenReturn(List.of(task));
    when(taskRepository.countByGroupId("g2")).thenReturn(2L);
    when(filterRepository.findAllByUserIdOrderByCreatedAtAsc("user-a")).thenReturn(List.of());

    groupService.deleteGroup("user-a", "g1", "g2", false);

    assertEquals("g2", task.getGroup().getId());
    assertEquals(2, task.getPosition());
    verify(taskRepository).saveAll(List.of(task));
    verify(groupRepository).delete(source);
  }

  @Test
  void createCustomHabitWithoutDaysThrowsValidationError() {
    when(habitRepository.existsDuplicateName("user-a", "Gym", null)).thenReturn(false);

    CreateHabitRequest req = new CreateHabitRequest(
        "Gym", "Workout", "30m", "custom", List.of(), "#2563eb"
    );

    assertThrows(ValidationException.class, () -> habitService.createHabit("user-a", req));
  }

  @Test
  void setHabitLogRejectsFarFutureDateAndIsIdempotent() {
    HabitEntity habit = new HabitEntity();
    habit.setId("h1");
    habit.setUser(userA);

    when(habitRepository.findById("h1")).thenReturn(Optional.of(habit));

    assertThrows(
        ValidationException.class,
        () -> habitService.setHabitLog("user-a", "h1", "2027-01-01", true)
    );

    HabitLogId logId = new HabitLogId("h1", "2026-12-15");
    when(habitLogRepository.existsById(logId)).thenReturn(true);

    habitService.setHabitLog("user-a", "h1", "2026-12-15", true);
    verify(habitLogRepository, never()).saveAndFlush(any());
  }
}
