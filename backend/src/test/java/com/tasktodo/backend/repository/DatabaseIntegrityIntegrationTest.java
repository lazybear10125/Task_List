package com.tasktodo.backend.repository;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.tasktodo.backend.dto.group.CreateGroupRequest;
import com.tasktodo.backend.dto.group.GroupDto;
import com.tasktodo.backend.dto.pomodoro.CreatePomodoroSessionRequest;
import com.tasktodo.backend.dto.pomodoro.PomodoroSessionDto;
import com.tasktodo.backend.dto.tag.CreateTagRequest;
import com.tasktodo.backend.dto.tag.TagDto;
import com.tasktodo.backend.dto.task.CreateTaskRequest;
import com.tasktodo.backend.dto.task.TaskDto;
import com.tasktodo.backend.entity.GroupEntity;
import com.tasktodo.backend.entity.PomodoroSessionEntity;
import com.tasktodo.backend.entity.UserEntity;
import com.tasktodo.backend.service.GroupService;
import com.tasktodo.backend.service.PomodoroService;
import com.tasktodo.backend.service.TagService;
import com.tasktodo.backend.service.TaskService;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.dao.DataAccessException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;

@SpringBootTest
@ActiveProfiles("test")
class DatabaseIntegrityIntegrationTest {

  @Autowired private JdbcTemplate jdbcTemplate;
  @Autowired private UserRepository userRepository;
  @Autowired private GroupRepository groupRepository;
  @Autowired private TaskRepository taskRepository;
  @Autowired private PomodoroSessionRepository pomodoroSessionRepository;
  @Autowired private GroupService groupService;
  @Autowired private TaskService taskService;
  @Autowired private TagService tagService;
  @Autowired private PomodoroService pomodoroService;

  @Test
  void flywayCreatesExactElevenApplicationTables() {
    List<String> tables = jdbcTemplate.queryForList(
        "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' AND name <> 'flyway_schema_history' ORDER BY name",
        String.class
    );

    assertEquals(
        List.of(
            "custom_filters",
            "groups",
            "habit_logs",
            "habits",
            "pomodoro_sessions",
            "subtasks",
            "tags",
            "task_tags",
            "tasks",
            "user_settings",
            "users"
        ),
        tables
    );
  }

  @Test
  void deletingTaskDetachesPomodoroWhileKeepingSnapshotAndDeletingTagKeepsTask() {
    UserEntity user = createUser();
    GroupDto g = groupService.createGroup(user.getId(), new CreateGroupRequest("Work", null));
    TagDto tag = tagService.createTag(user.getId(), new CreateTagRequest("Backend", "#2563eb"));

    TaskDto task = taskService.createTask(
        user.getId(),
        new CreateTaskRequest(
            g.id(), "API Task", "Implement REST", "high", "2026-12-15", "2026-12-16",
            List.of(tag.id()), List.of(), false, false, true, false, false
        )
    );

    PomodoroSessionDto session = pomodoroService.createSession(
        user.getId(),
        new CreatePomodoroSessionRequest("focus", 25, 1500, task.id(), "2026-12-15", null)
    );
    assertEquals(task.id(), session.taskId());
    assertEquals("API Task", session.taskTitle());

    // Deleting tag keeps task intact
    tagService.deleteTag(user.getId(), tag.id());
    TaskDto afterTagDelete = taskService.getTaskById(user.getId(), task.id());
    assertTrue(afterTagDelete.tagIds().isEmpty());

    // Deleting task keeps pomodoro session snapshot with null task_id
    taskService.deleteTask(user.getId(), task.id());
    PomodoroSessionEntity persistedSession =
        pomodoroSessionRepository.findById(session.id()).orElseThrow();
    assertNull(persistedSession.getTask());
    assertEquals("API Task", persistedSession.getTaskTitleSnapshot());
  }

  @Test
  void transactionRollsBackWhenMoveAndDeleteFailsMidOperation() {
    UserEntity user = createUser();
    GroupDto g1 = groupService.createGroup(user.getId(), new CreateGroupRequest("Source", null));
    TaskDto task = taskService.createTask(
        user.getId(),
        new CreateTaskRequest(
            g1.id(), "Safe Task", "Must survive", "medium", null, null,
            List.of(), List.of(), false, false, false, false, false
        )
    );

    // Attempt deleteGroup moving tasks into a non-existent targetGroupId -> must roll back cleanly
    assertThrows(
        RuntimeException.class,
        () -> groupService.deleteGroup(user.getId(), g1.id(), "non-existent-group", false)
    );

    GroupEntity survivingGroup = groupRepository.findById(g1.id()).orElse(null);
    assertNotNull(survivingGroup);
    assertEquals(g1.id(), taskRepository.findById(task.id()).orElseThrow().getGroup().getId());
  }

  @Test
  void databaseEnforcesCaseInsensitiveUniqueGroupConstraint() {
    UserEntity user = createUser();
    GroupEntity g1 = new GroupEntity();
    g1.setUser(user);
    g1.setTitle("Alpha");
    g1.setType("alpha");
    groupRepository.saveAndFlush(g1);

    GroupEntity g2 = new GroupEntity();
    g2.setUser(user);
    g2.setTitle(" alpha ");
    g2.setType("alpha");

    DataAccessException thrown = assertThrows(
        DataAccessException.class,
        () -> groupRepository.saveAndFlush(g2)
    );
    assertTrue(
        thrown.getMostSpecificCause().getMessage().contains("UNIQUE constraint failed")
    );
  }

  private UserEntity createUser() {
    UserEntity user = new UserEntity();
    user.setEmail("db-" + UUID.randomUUID() + "@example.com");
    user.setDisplayName("DB Tester");
    user.setPasswordHash("hashed");
    return userRepository.saveAndFlush(user);
  }
}
