package com.tasktodo.backend.service;

import com.tasktodo.backend.dto.common.PagedResponse;
import com.tasktodo.backend.dto.task.CreateTaskRequest;
import com.tasktodo.backend.dto.task.MoveTaskRequest;
import com.tasktodo.backend.dto.task.PatchTaskRequest;
import com.tasktodo.backend.dto.task.SubtaskDto;
import com.tasktodo.backend.dto.task.SubtaskInput;
import com.tasktodo.backend.dto.task.TaskDto;
import com.tasktodo.backend.dto.task.UpdateTaskRequest;
import com.tasktodo.backend.entity.GroupEntity;
import com.tasktodo.backend.entity.SubtaskEntity;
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
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.Predicate;
import java.time.Clock;
import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class TaskService {

  private final TaskRepository taskRepository;
  private final GroupRepository groupRepository;
  private final TagRepository tagRepository;
  private final PomodoroSessionRepository pomodoroSessionRepository;
  private final ResourceGuard guard;
  private final TaskMapper taskMapper;
  private final Clock clock;

  public TaskService(
      TaskRepository taskRepository,
      GroupRepository groupRepository,
      TagRepository tagRepository,
      PomodoroSessionRepository pomodoroSessionRepository,
      ResourceGuard guard,
      TaskMapper taskMapper,
      Clock clock
  ) {
    this.taskRepository = taskRepository;
    this.groupRepository = groupRepository;
    this.tagRepository = tagRepository;
    this.pomodoroSessionRepository = pomodoroSessionRepository;
    this.guard = guard;
    this.taskMapper = taskMapper;
    this.clock = clock;
  }

  @Transactional(readOnly = true)
  public PagedResponse<TaskDto> getTasks(
      String userId,
      String groupId,
      Boolean completed,
      String priority,
      String tagId,
      String keyword,
      int page,
      int size
  ) {
    int safePage = Math.max(0, page);
    int safeSize = Math.min(200, Math.max(1, size));

    Specification<TaskEntity> spec = (root, query, cb) -> {
      List<Predicate> predicates = new ArrayList<>();
      predicates.add(cb.equal(root.get("user").get("id"), userId));

      if (groupId != null && !groupId.isBlank()) {
        predicates.add(cb.equal(root.get("group").get("id"), groupId));
      }
      if (completed != null) {
        predicates.add(cb.equal(root.get("completed"), completed));
      }
      if (priority != null && !priority.isBlank()) {
        predicates.add(cb.equal(root.get("priority"), priority.trim().toLowerCase()));
      }
      if (tagId != null && !tagId.isBlank()) {
        query.distinct(true);
        Join<TaskEntity, TagEntity> tagJoin = root.join("tags");
        predicates.add(cb.equal(tagJoin.get("id"), tagId));
      }
      if (keyword != null && !keyword.isBlank()) {
        String pattern = "%" + keyword.trim().toLowerCase() + "%";
        predicates.add(
            cb.or(
                cb.like(cb.lower(root.get("title")), pattern),
                cb.like(cb.lower(root.get("description")), pattern)
            )
        );
      }
      return cb.and(predicates.toArray(Predicate[]::new));
    };

    PageRequest pageable = PageRequest.of(
        safePage,
        safeSize,
        Sort.by(Sort.Order.desc("pinned"), Sort.Order.asc("position"), Sort.Order.asc("createdAt"))
    );
    Page<TaskDto> results = taskRepository.findAll(spec, pageable).map(taskMapper::toDto);
    return PagedResponse.from(results);
  }

  @Transactional(readOnly = true)
  public TaskDto getTaskById(String userId, String taskId) {
    TaskEntity entity = guard.requireOwned(
        taskRepository.findById(taskId),
        t -> t.getUser().getId(),
        userId,
        "Task"
    );
    return taskMapper.toDto(entity);
  }

  @Transactional
  public TaskDto createTask(String userId, CreateTaskRequest request) {
    UserEntity user = guard.requireUser(userId);
    GroupEntity group = guard.requireOwned(
        groupRepository.findById(request.groupId()),
        g -> g.getUser().getId(),
        userId,
        "Group"
    );

    String trimmedTitle = request.title().trim();
    if (taskRepository.existsDuplicateTitle(userId, trimmedTitle, null)) {
      throw new ConflictException("DUPLICATE_TASK", "Task title already exists");
    }

    String startDate = normalizeDateOrNull(request.startDate(), "startDate");
    String dueDate = normalizeDateOrNull(request.dueDate(), "dueDate");
    validateDateOrder(startDate, dueDate);

    Set<TagEntity> tags = resolveOwnedTags(userId, request.tagIds());

    TaskEntity task = new TaskEntity();
    task.setUser(user);
    task.setGroup(group);
    task.setTitle(trimmedTitle);
    task.setDescription(request.description().trim());
    task.setPriority(resolvePriority(request.priority()));
    task.setStartDate(startDate);
    task.setDueDate(dueDate);
    task.setPinned(Boolean.TRUE.equals(request.pinned()));
    task.setInInbox(Boolean.TRUE.equals(request.inInbox()));
    task.setImportant(Boolean.TRUE.equals(request.isImportant()));
    task.setUrgent(Boolean.TRUE.equals(request.isUrgent()));

    boolean isCompleted = request.completed() != null
        ? request.completed()
        : "complete".equals(group.getType());
    task.setCompleted(isCompleted);
    task.setCompletedAt(isCompleted ? clock.instant() : null);
    task.setPosition((int) taskRepository.countByGroupId(group.getId()));
    task.setTags(tags);
    applySubtasks(task, request.subtasks());

    return taskMapper.toDto(taskRepository.saveAndFlush(task));
  }

  @Transactional
  public TaskDto updateTask(String userId, String taskId, UpdateTaskRequest request) {
    TaskEntity task = guard.requireOwned(
        taskRepository.findById(taskId),
        t -> t.getUser().getId(),
        userId,
        "Task"
    );
    guard.verifyVersion(task.getVersion(), request.version(), "Task");

    GroupEntity targetGroup = guard.requireOwned(
        groupRepository.findById(request.groupId()),
        g -> g.getUser().getId(),
        userId,
        "Group"
    );

    String trimmedTitle = request.title().trim();
    if (taskRepository.existsDuplicateTitle(userId, trimmedTitle, taskId)) {
      throw new ConflictException("DUPLICATE_TASK", "Task title already exists");
    }

    String startDate = normalizeDateOrNull(request.startDate(), "startDate");
    String dueDate = normalizeDateOrNull(request.dueDate(), "dueDate");
    validateDateOrder(startDate, dueDate);

    Set<TagEntity> tags = resolveOwnedTags(userId, request.tagIds());

    task.setGroup(targetGroup);
    task.setTitle(trimmedTitle);
    task.setDescription(request.description().trim());
    task.setPriority(resolvePriority(request.priority()));
    task.setStartDate(startDate);
    task.setDueDate(dueDate);
    task.setPinned(Boolean.TRUE.equals(request.pinned()));
    task.setInInbox(Boolean.TRUE.equals(request.inInbox()));
    task.setImportant(Boolean.TRUE.equals(request.isImportant()));
    task.setUrgent(Boolean.TRUE.equals(request.isUrgent()));

    boolean nextCompleted = request.completed() != null
        ? request.completed()
        : task.isCompleted();
    applyCompletionState(task, nextCompleted);
    task.setTags(tags);
    applySubtasks(task, request.subtasks());

    return taskMapper.toDto(taskRepository.saveAndFlush(task));
  }

  @Transactional
  public TaskDto patchTask(String userId, String taskId, PatchTaskRequest request) {
    TaskEntity task = guard.requireOwned(
        taskRepository.findById(taskId),
        t -> t.getUser().getId(),
        userId,
        "Task"
    );
    guard.verifyVersion(task.getVersion(), request.version(), "Task");

    if (request.groupId() != null && !request.groupId().isBlank()) {
      GroupEntity targetGroup = guard.requireOwned(
          groupRepository.findById(request.groupId()),
          g -> g.getUser().getId(),
          userId,
          "Group"
      );
      task.setGroup(targetGroup);
    }

    if (request.priority() != null) {
      task.setPriority(request.priority());
    }

    String nextStart = Boolean.TRUE.equals(request.clearStartDate())
        ? null
        : (request.startDate() != null
            ? normalizeDateOrNull(request.startDate(), "startDate")
            : task.getStartDate());
    String nextDue = Boolean.TRUE.equals(request.clearDueDate())
        ? null
        : (request.dueDate() != null
            ? normalizeDateOrNull(request.dueDate(), "dueDate")
            : task.getDueDate());
    validateDateOrder(nextStart, nextDue);
    task.setStartDate(nextStart);
    task.setDueDate(nextDue);

    if (request.tagIds() != null) {
      task.setTags(resolveOwnedTags(userId, request.tagIds()));
    }
    if (request.pinned() != null) {
      task.setPinned(request.pinned());
    }
    if (request.inInbox() != null) {
      task.setInInbox(request.inInbox());
    }
    if (request.isImportant() != null) {
      task.setImportant(request.isImportant());
    }
    if (request.isUrgent() != null) {
      task.setUrgent(request.isUrgent());
    }
    if (request.completed() != null) {
      applyCompletionState(task, request.completed());
    }

    return taskMapper.toDto(taskRepository.saveAndFlush(task));
  }

  @Transactional
  public TaskDto moveTask(String userId, String taskId, MoveTaskRequest request) {
    TaskEntity task = guard.requireOwned(
        taskRepository.findById(taskId),
        t -> t.getUser().getId(),
        userId,
        "Task"
    );
    guard.verifyVersion(task.getVersion(), request.version(), "Task");

    GroupEntity targetGroup = guard.requireOwned(
        groupRepository.findById(request.targetGroupId()),
        g -> g.getUser().getId(),
        userId,
        "Group"
    );

    task.setGroup(targetGroup);
    if (request.position() != null && request.position() >= 0) {
      task.setPosition(request.position());
    } else {
      task.setPosition((int) taskRepository.countByGroupId(targetGroup.getId()));
    }

    return taskMapper.toDto(taskRepository.saveAndFlush(task));
  }

  @Transactional
  public SubtaskDto toggleSubtask(
      String userId,
      String taskId,
      String subtaskId,
      Boolean completedOverride
  ) {
    TaskEntity task = guard.requireOwned(
        taskRepository.findById(taskId),
        t -> t.getUser().getId(),
        userId,
        "Task"
    );

    SubtaskEntity target = task.getSubtasks().stream()
        .filter(s -> s.getId().equals(subtaskId))
        .findFirst()
        .orElseThrow(() -> new ResourceNotFoundException("Subtask not found"));

    boolean next = completedOverride != null ? completedOverride : !target.isCompleted();
    target.setCompleted(next);
    taskRepository.saveAndFlush(task);

    return taskMapper.toSubtaskDto(target);
  }

  @Transactional
  public void deleteTask(String userId, String taskId) {
    TaskEntity task = guard.requireOwned(
        taskRepository.findById(taskId),
        t -> t.getUser().getId(),
        userId,
        "Task"
    );
    pomodoroSessionRepository.detachTaskReference(taskId);
    taskRepository.delete(task);
    taskRepository.flush();
  }

  private void applyCompletionState(TaskEntity task, boolean completed) {
    if (completed) {
      if (!task.isCompleted() || task.getCompletedAt() == null) {
        task.setCompletedAt(clock.instant());
      }
      task.setCompleted(true);
    } else {
      task.setCompleted(false);
      task.setCompletedAt(null);
    }
  }

  private void applySubtasks(TaskEntity task, List<SubtaskInput> inputs) {
    task.getSubtasks().clear();
    if (inputs == null || inputs.isEmpty()) {
      return;
    }

    int pos = 0;
    for (SubtaskInput input : inputs) {
      if (input == null || input.title() == null || input.title().trim().isEmpty()) {
        continue;
      }
      SubtaskEntity sub = new SubtaskEntity();
      sub.setTask(task);
      sub.setTitle(input.title().trim());
      sub.setCompleted(Boolean.TRUE.equals(input.completed()));
      sub.setPosition(pos++);
      task.getSubtasks().add(sub);
    }
  }

  private Set<TagEntity> resolveOwnedTags(String userId, List<String> tagIds) {
    Set<TagEntity> resolved = new LinkedHashSet<>();
    if (tagIds == null || tagIds.isEmpty()) {
      return resolved;
    }
    List<String> distinctIds = tagIds.stream()
        .filter(id -> id != null && !id.isBlank())
        .distinct()
        .toList();

    for (String tagId : distinctIds) {
      TagEntity tag = tagRepository
          .findById(tagId)
          .orElseThrow(() -> new ResourceNotFoundException("Tag not found: " + tagId));
      if (!tag.getUser().getId().equals(userId)) {
        throw new ForbiddenException("You do not have access to tag: " + tagId);
      }
      resolved.add(tag);
    }
    return resolved;
  }

  private String resolvePriority(String raw) {
    if (raw == null || raw.isBlank()) {
      return "none";
    }
    return raw.trim().toLowerCase();
  }

  private String normalizeDateOrNull(String raw, String field) {
    if (raw == null || raw.isBlank()) {
      return null;
    }
    try {
      return LocalDate.parse(raw.trim()).toString();
    } catch (DateTimeParseException ex) {
      throw new ValidationException(
          "Invalid date format, expected YYYY-MM-DD",
          Map.of(field, "Must use YYYY-MM-DD")
      );
    }
  }

  private void validateDateOrder(String startDate, String dueDate) {
    if (startDate != null && dueDate != null && dueDate.compareTo(startDate) < 0) {
      throw new ValidationException(
          "Due date must be on or after start date",
          Map.of("dueDate", "Due date cannot be earlier than start date")
      );
    }
  }
}
