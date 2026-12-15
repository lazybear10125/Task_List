package com.tasktodo.backend.service;

import com.tasktodo.backend.dto.filter.FilterConditionsDto;
import com.tasktodo.backend.dto.tag.CreateTagRequest;
import com.tasktodo.backend.dto.tag.TagDto;
import com.tasktodo.backend.dto.tag.UpdateTagRequest;
import com.tasktodo.backend.entity.CustomFilterEntity;
import com.tasktodo.backend.entity.TagEntity;
import com.tasktodo.backend.entity.TaskEntity;
import com.tasktodo.backend.entity.UserEntity;
import com.tasktodo.backend.exception.ConflictException;
import com.tasktodo.backend.mapper.FilterMapper;
import com.tasktodo.backend.mapper.TagMapper;
import com.tasktodo.backend.repository.CustomFilterRepository;
import com.tasktodo.backend.repository.TagRepository;
import com.tasktodo.backend.repository.TaskRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class TagService {

  private final TagRepository tagRepository;
  private final TaskRepository taskRepository;
  private final CustomFilterRepository filterRepository;
  private final ResourceGuard guard;
  private final TagMapper tagMapper;
  private final FilterMapper filterMapper;

  public TagService(
      TagRepository tagRepository,
      TaskRepository taskRepository,
      CustomFilterRepository filterRepository,
      ResourceGuard guard,
      TagMapper tagMapper,
      FilterMapper filterMapper
  ) {
    this.tagRepository = tagRepository;
    this.taskRepository = taskRepository;
    this.filterRepository = filterRepository;
    this.guard = guard;
    this.tagMapper = tagMapper;
    this.filterMapper = filterMapper;
  }

  @Transactional(readOnly = true)
  public List<TagDto> getAllTags(String userId) {
    return tagRepository.findAllByUserIdOrderByCreatedAtAsc(userId).stream()
        .map(tagMapper::toDto)
        .toList();
  }

  @Transactional
  public TagDto createTag(String userId, CreateTagRequest request) {
    String trimmedName = request.name().trim();
    if (tagRepository.existsDuplicateName(userId, trimmedName, null)) {
      throw new ConflictException("DUPLICATE_TAG", "Tag name already exists");
    }

    UserEntity user = guard.requireUser(userId);
    TagEntity entity = new TagEntity();
    entity.setUser(user);
    entity.setName(trimmedName);
    entity.setColor(request.color());

    return tagMapper.toDto(tagRepository.saveAndFlush(entity));
  }

  @Transactional
  public TagDto updateTag(String userId, String tagId, UpdateTagRequest request) {
    TagEntity entity = guard.requireOwned(
        tagRepository.findById(tagId),
        tag -> tag.getUser().getId(),
        userId,
        "Tag"
    );
    guard.verifyVersion(entity.getVersion(), request.version(), "Tag");

    String trimmedName = request.name().trim();
    if (tagRepository.existsDuplicateName(userId, trimmedName, tagId)) {
      throw new ConflictException("DUPLICATE_TAG", "Tag name already exists");
    }

    entity.setName(trimmedName);
    entity.setColor(request.color());
    return tagMapper.toDto(tagRepository.saveAndFlush(entity));
  }

  @Transactional
  public void deleteTag(String userId, String tagId) {
    TagEntity entity = guard.requireOwned(
        tagRepository.findById(tagId),
        tag -> tag.getUser().getId(),
        userId,
        "Tag"
    );

    // Detach tag from tasks explicitly before deleting tag (preserves all tasks)
    List<TaskEntity> taggedTasks = taskRepository.findAllByTagId(tagId);
    for (TaskEntity task : taggedTasks) {
      task.getTags().removeIf(t -> t.getId().equals(tagId));
    }
    taskRepository.saveAll(taggedTasks);

    // Clean soft references in custom filters inside the same transaction
    List<CustomFilterEntity> filters = filterRepository.findAllByUserIdOrderByCreatedAtAsc(userId);
    for (CustomFilterEntity filter : filters) {
      FilterConditionsDto conditions = filterMapper.deserializeConditions(filter.getConditionsJson());
      if (conditions.tagIds().contains(tagId)) {
        List<String> cleaned = conditions.tagIds().stream()
            .filter(id -> !id.equals(tagId))
            .toList();
        FilterConditionsDto updated = new FilterConditionsDto(
            conditions.keyword(),
            conditions.priorities(),
            conditions.groupIds(),
            cleaned,
            conditions.completion(),
            conditions.dueFilter(),
            conditions.pinnedOnly()
        );
        filter.setConditionsJson(filterMapper.serializeConditions(updated));
        filterRepository.save(filter);
      }
    }

    tagRepository.delete(entity);
    tagRepository.flush();
  }
}
