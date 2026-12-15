package com.tasktodo.backend.service;

import com.tasktodo.backend.dto.filter.FilterConditionsDto;
import com.tasktodo.backend.dto.group.CreateGroupRequest;
import com.tasktodo.backend.dto.group.GroupDto;
import com.tasktodo.backend.dto.group.UpdateGroupRequest;
import com.tasktodo.backend.entity.CustomFilterEntity;
import com.tasktodo.backend.entity.GroupEntity;
import com.tasktodo.backend.entity.TaskEntity;
import com.tasktodo.backend.entity.UserEntity;
import com.tasktodo.backend.exception.ConflictException;
import com.tasktodo.backend.exception.ValidationException;
import com.tasktodo.backend.mapper.FilterMapper;
import com.tasktodo.backend.mapper.GroupMapper;
import com.tasktodo.backend.repository.CustomFilterRepository;
import com.tasktodo.backend.repository.GroupRepository;
import com.tasktodo.backend.repository.PomodoroSessionRepository;
import com.tasktodo.backend.repository.TaskRepository;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class GroupService {

  private final GroupRepository groupRepository;
  private final TaskRepository taskRepository;
  private final CustomFilterRepository filterRepository;
  private final PomodoroSessionRepository pomodoroSessionRepository;
  private final ResourceGuard guard;
  private final GroupMapper groupMapper;
  private final FilterMapper filterMapper;

  public GroupService(
      GroupRepository groupRepository,
      TaskRepository taskRepository,
      CustomFilterRepository filterRepository,
      PomodoroSessionRepository pomodoroSessionRepository,
      ResourceGuard guard,
      GroupMapper groupMapper,
      FilterMapper filterMapper
  ) {
    this.groupRepository = groupRepository;
    this.taskRepository = taskRepository;
    this.filterRepository = filterRepository;
    this.pomodoroSessionRepository = pomodoroSessionRepository;
    this.guard = guard;
    this.groupMapper = groupMapper;
    this.filterMapper = filterMapper;
  }

  @Transactional(readOnly = true)
  public List<GroupDto> getAllGroups(String userId, boolean includeTasks) {
    List<GroupEntity> groups = groupRepository.findAllByUserIdOrderByPositionAscCreatedAtAsc(userId);
    return groups.stream().map(g -> groupMapper.toDto(g, includeTasks)).toList();
  }

  @Transactional
  public GroupDto createGroup(String userId, CreateGroupRequest request) {
    String trimmedTitle = request.title().trim();
    if (groupRepository.existsDuplicateTitle(userId, trimmedTitle, null)) {
      throw new ConflictException("DUPLICATE_GROUP", "Group name already exists");
    }

    UserEntity user = guard.requireUser(userId);
    List<GroupEntity> existing =
        groupRepository.findAllByUserIdOrderByPositionAscCreatedAtAsc(userId);

    GroupEntity entity = new GroupEntity();
    entity.setUser(user);
    entity.setTitle(trimmedTitle);
    entity.setType(deriveType(trimmedTitle, request.type()));
    entity.setPosition(existing.size());

    return groupMapper.toDto(groupRepository.saveAndFlush(entity), false);
  }

  @Transactional
  public GroupDto updateGroup(String userId, String groupId, UpdateGroupRequest request) {
    GroupEntity entity = guard.requireOwned(
        groupRepository.findById(groupId),
        g -> g.getUser().getId(),
        userId,
        "Group"
    );
    guard.verifyVersion(entity.getVersion(), request.version(), "Group");

    String trimmedTitle = request.title().trim();
    if (groupRepository.existsDuplicateTitle(userId, trimmedTitle, groupId)) {
      throw new ConflictException("DUPLICATE_GROUP", "Group name already exists");
    }

    entity.setTitle(trimmedTitle);
    entity.setType(deriveType(trimmedTitle, null));
    return groupMapper.toDto(groupRepository.saveAndFlush(entity), false);
  }

  @Transactional
  public void deleteGroup(
      String userId,
      String groupId,
      String targetGroupId,
      boolean force
  ) {
    GroupEntity group = guard.requireOwned(
        groupRepository.findById(groupId),
        g -> g.getUser().getId(),
        userId,
        "Group"
    );

    List<TaskEntity> groupTasks = taskRepository.findAllByGroupId(groupId);
    if (!groupTasks.isEmpty()) {
      if (targetGroupId != null && !targetGroupId.isBlank()) {
        if (targetGroupId.equals(groupId)) {
          throw new ValidationException(
              "Target group cannot be the same as the group being deleted",
              Map.of("targetGroupId", "Must specify a different target group")
          );
        }
        GroupEntity targetGroup = guard.requireOwned(
            groupRepository.findById(targetGroupId),
            g -> g.getUser().getId(),
            userId,
            "Target group"
        );
        int basePos = (int) taskRepository.countByGroupId(targetGroup.getId());
        for (int i = 0; i < groupTasks.size(); i++) {
          TaskEntity t = groupTasks.get(i);
          t.setGroup(targetGroup);
          t.setPosition(basePos + i);
        }
        taskRepository.saveAll(groupTasks);
        taskRepository.flush();
      } else if (!force) {
        throw new ConflictException(
            "GROUP_NOT_EMPTY",
            "Group still contains tasks. Move tasks to targetGroupId or confirm force=true."
        );
      } else {
        for (TaskEntity t : groupTasks) {
          pomodoroSessionRepository.detachTaskReference(t.getId());
        }
      }
    }

    cleanGroupFromFilters(userId, groupId);
    group.getTasks().clear();
    groupRepository.delete(group);
    groupRepository.flush();
  }

  @Transactional
  public List<GroupDto> resetDefaultGroups(String userId) {
    UserEntity user = guard.requireUser(userId);
    List<TaskEntity> userTasks = taskRepository.findAllByUserIdOrderByPositionAscCreatedAtAsc(userId);
    for (TaskEntity t : userTasks) {
      pomodoroSessionRepository.detachTaskReference(t.getId());
    }
    taskRepository.deleteAllByUserId(userId);
    groupRepository.deleteAllByUserId(userId);
    groupRepository.flush();

    List<GroupSeed> seeds = List.of(
        new GroupSeed("todo", "To do", List.of("Task1", "Task2", "Task3"), List.of("Des task 1", "Des task 2", "Des task 3")),
        new GroupSeed("inprogress", "In progress", List.of("Task4", "Task5", "Task6"), List.of("Des task 4", "Des task 5", "Des task 6")),
        new GroupSeed("complete", "Complete", List.of("Task7", "Task8", "Task9"), List.of("Des task 7", "Des task 8", "Des task 9")),
        new GroupSeed("animal", "Animal", List.of("Task10", "Task11", "Task12"), List.of("Des task 10", "Des task 11", "Des task 12")),
        new GroupSeed("zoo", "Zoo", List.of("Task13", "Task14", "Task15"), List.of("Des task 7", "Des task 8", "Des task 9")),
        new GroupSeed("name", "Name", List.of("Task16", "Task17", "Task18"), List.of("Des task 7", "Des task 8", "Des task 9"))
    );

    for (int gIdx = 0; gIdx < seeds.size(); gIdx++) {
      GroupSeed seed = seeds.get(gIdx);
      GroupEntity group = new GroupEntity();
      group.setUser(user);
      group.setType(seed.type());
      group.setTitle(seed.title());
      group.setPosition(gIdx);
      GroupEntity savedGroup = groupRepository.save(group);

      boolean isCompleteGroup = "complete".equals(seed.type());
      for (int tIdx = 0; tIdx < seed.taskTitles().size(); tIdx++) {
        TaskEntity task = new TaskEntity();
        task.setUser(user);
        task.setGroup(savedGroup);
        task.setTitle(seed.taskTitles().get(tIdx));
        task.setDescription(seed.taskDescriptions().get(tIdx));
        task.setPriority("none");
        task.setCompleted(isCompleteGroup);
        task.setCompletedAt(isCompleteGroup ? Instant.now() : null);
        task.setPosition(tIdx);
        taskRepository.save(task);
      }
    }

    groupRepository.flush();
    return getAllGroups(userId, true);
  }

  private void cleanGroupFromFilters(String userId, String removedGroupId) {
    List<CustomFilterEntity> filters = filterRepository.findAllByUserIdOrderByCreatedAtAsc(userId);
    for (CustomFilterEntity filter : filters) {
      FilterConditionsDto conditions = filterMapper.deserializeConditions(filter.getConditionsJson());
      if (conditions.groupIds().contains(removedGroupId)) {
        List<String> remaining = conditions.groupIds().stream()
            .filter(id -> !id.equals(removedGroupId))
            .toList();
        FilterConditionsDto updated = new FilterConditionsDto(
            conditions.keyword(),
            conditions.priorities(),
            remaining,
            conditions.tagIds(),
            conditions.completion(),
            conditions.dueFilter(),
            conditions.pinnedOnly()
        );
        filter.setConditionsJson(filterMapper.serializeConditions(updated));
        filterRepository.save(filter);
      }
    }
  }

  private String deriveType(String title, String requestedType) {
    if (requestedType != null && !requestedType.isBlank()) {
      return requestedType.trim().toLowerCase().replaceAll("\\s+", "-");
    }
    return title.trim().toLowerCase().replaceAll("\\s+", "-");
  }

  private record GroupSeed(
      String type,
      String title,
      List<String> taskTitles,
      List<String> taskDescriptions
  ) {}
}
