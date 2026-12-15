package com.tasktodo.backend.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.tasktodo.backend.dto.task.CreateTaskRequest;
import com.tasktodo.backend.dto.task.PatchTaskRequest;
import com.tasktodo.backend.dto.task.TaskDto;
import com.tasktodo.backend.entity.GroupEntity;
import com.tasktodo.backend.entity.TagEntity;
import com.tasktodo.backend.entity.TaskEntity;
import com.tasktodo.backend.entity.UserEntity;
import com.tasktodo.backend.exception.ConflictException;
import com.tasktodo.backend.exception.ForbiddenException;
import com.tasktodo.backend.exception.ResourceNotFoundException;
import com.tasktodo.backend.exception.ValidationException;
import com.tasktodo.backend.mapper.TaskMapper;
import com.tasktodo.backend.repository.GroupRepository;
import com.tasktodo.backend.repository.PomodoroSessionRepository;
import com.tasktodo.backend.repository.TagRepository;
import com.tasktodo.backend.repository.TaskRepository;
import com.tasktodo.backend.repository.UserRepository;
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
class TaskServiceTest {

  @Mock private TaskRepository taskRepository;
  @Mock private GroupRepository groupRepository;
  @Mock private TagRepository tagRepository;
  @Mock private PomodoroSessionRepository pomodoroSessionRepository;
  @Mock private UserRepository userRepository;

  private TaskService taskService;
  private UserEntity userA;
  private UserEntity userB;
  private GroupEntity groupA;

  @BeforeEach
  void setUp() {
    ResourceGuard guard = new ResourceGuard(userRepository);
    TaskMapper mapper = new TaskMapper();
    Clock fixedClock = Clock.fixed(Instant.parse("2026-12-15T10:00:00Z"), ZoneOffset.UTC);
    taskService = new TaskService(
        taskRepository,
        groupRepository,
        tagRepository,
        pomodoroSessionRepository,
        guard,
        mapper,
        fixedClock
    );

    userA = new UserEntity();
    userA.setId("user-a");

    userB = new UserEntity();
    userB.setId("user-b");

    groupA = new GroupEntity();
    groupA.setId("group-a");
    groupA.setUser(userA);
    groupA.setType("todo");
    groupA.setTitle("To do");
  }

  @Test
  void createTaskRejectsDuplicateTitleWithConflict() {
    when(userRepository.findById("user-a")).thenReturn(Optional.of(userA));
    when(groupRepository.findById("group-a")).thenReturn(Optional.of(groupA));
    when(taskRepository.existsDuplicateTitle("user-a", "Existing", null)).thenReturn(true);

    CreateTaskRequest req = new CreateTaskRequest(
        "group-a", "Existing", "Desc", "high", null, null,
        List.of(), List.of(), false, false, false, false, false
    );

    assertThrows(ConflictException.class, () -> taskService.createTask("user-a", req));
  }

  @Test
  void createTaskRejectsDueDateBeforeStartDateWithValidationError() {
    when(userRepository.findById("user-a")).thenReturn(Optional.of(userA));
    when(groupRepository.findById("group-a")).thenReturn(Optional.of(groupA));
    when(taskRepository.existsDuplicateTitle("user-a", "Task 1", null)).thenReturn(false);

    CreateTaskRequest req = new CreateTaskRequest(
        "group-a", "Task 1", "Desc", "none", "2026-12-20", "2026-12-18",
        List.of(), List.of(), false, false, false, false, false
    );

    assertThrows(ValidationException.class, () -> taskService.createTask("user-a", req));
  }

  @Test
  void createTaskRejectsForeignTagWithForbidden() {
    TagEntity foreignTag = new TagEntity();
    foreignTag.setId("tag-b");
    foreignTag.setUser(userB);

    when(userRepository.findById("user-a")).thenReturn(Optional.of(userA));
    when(groupRepository.findById("group-a")).thenReturn(Optional.of(groupA));
    when(taskRepository.existsDuplicateTitle("user-a", "Task 1", null)).thenReturn(false);
    when(tagRepository.findById("tag-b")).thenReturn(Optional.of(foreignTag));

    CreateTaskRequest req = new CreateTaskRequest(
        "group-a", "Task 1", "Desc", "none", null, null,
        List.of("tag-b"), List.of(), false, false, false, false, false
    );

    assertThrows(ForbiddenException.class, () -> taskService.createTask("user-a", req));
  }

  @Test
  void patchTaskRejectsVersionMismatchWithConflict() {
    TaskEntity existing = new TaskEntity();
    existing.setId("task-1");
    existing.setUser(userA);
    existing.setGroup(groupA);
    existing.setVersion(3L);

    when(taskRepository.findById("task-1")).thenReturn(Optional.of(existing));

    PatchTaskRequest req = new PatchTaskRequest(
        null, null, null, null, null, null, null, true, null, null, null, null, 2L
    );

    assertThrows(ConflictException.class, () -> taskService.patchTask("user-a", "task-1", req));
  }

  @Test
  void getTaskThrowsForbiddenForOtherUserAndNotFoundForMissing() {
    TaskEntity foreignTask = new TaskEntity();
    foreignTask.setId("task-b");
    foreignTask.setUser(userB);
    foreignTask.setGroup(groupA);

    when(taskRepository.findById("task-b")).thenReturn(Optional.of(foreignTask));
    when(taskRepository.findById("missing")).thenReturn(Optional.empty());

    assertThrows(ForbiddenException.class, () -> taskService.getTaskById("user-a", "task-b"));
    assertThrows(ResourceNotFoundException.class, () -> taskService.getTaskById("user-a", "missing"));
  }

  @Test
  void deleteTaskDetachesPomodoroSessionsBeforeDeleting() {
    TaskEntity existing = new TaskEntity();
    existing.setId("task-1");
    existing.setUser(userA);
    existing.setGroup(groupA);

    when(taskRepository.findById("task-1")).thenReturn(Optional.of(existing));

    taskService.deleteTask("user-a", "task-1");

    verify(pomodoroSessionRepository).detachTaskReference("task-1");
    verify(taskRepository).delete(existing);
    verify(taskRepository).flush();
  }

  @Test
  void createTaskSucceedsAndReturnsDto() {
    when(userRepository.findById("user-a")).thenReturn(Optional.of(userA));
    when(groupRepository.findById("group-a")).thenReturn(Optional.of(groupA));
    when(taskRepository.existsDuplicateTitle("user-a", "Build API", null)).thenReturn(false);
    when(taskRepository.countByGroupId("group-a")).thenReturn(0L);
    when(taskRepository.saveAndFlush(any(TaskEntity.class))).thenAnswer(inv -> {
      TaskEntity saved = inv.getArgument(0);
      saved.setId("task-new");
      saved.setVersion(0L);
      return saved;
    });

    CreateTaskRequest req = new CreateTaskRequest(
        "group-a", " Build API ", " Layered Spring Boot ", "high",
        "2026-12-15", "2026-12-16", List.of(), List.of(), true, true, true, false, false
    );

    TaskDto dto = taskService.createTask("user-a", req);
    assertEquals("task-new", dto.id());
    assertEquals("Build API", dto.title());
    assertEquals("high", dto.priority());
    assertEquals("2026-12-15", dto.startDate());
    assertEquals("2026-12-16", dto.dueDate());
  }
}
