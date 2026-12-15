package com.tasktodo.backend.service;

import com.tasktodo.backend.dto.filter.CustomFilterDto;
import com.tasktodo.backend.dto.filter.SaveFilterRequest;
import com.tasktodo.backend.entity.CustomFilterEntity;
import com.tasktodo.backend.entity.UserEntity;
import com.tasktodo.backend.exception.ConflictException;
import com.tasktodo.backend.mapper.FilterMapper;
import com.tasktodo.backend.repository.CustomFilterRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class FilterService {

  private final CustomFilterRepository filterRepository;
  private final ResourceGuard guard;
  private final FilterMapper filterMapper;

  public FilterService(
      CustomFilterRepository filterRepository,
      ResourceGuard guard,
      FilterMapper filterMapper
  ) {
    this.filterRepository = filterRepository;
    this.guard = guard;
    this.filterMapper = filterMapper;
  }

  @Transactional(readOnly = true)
  public List<CustomFilterDto> getAllFilters(String userId) {
    return filterRepository.findAllByUserIdOrderByCreatedAtAsc(userId).stream()
        .map(filterMapper::toDto)
        .toList();
  }

  @Transactional
  public CustomFilterDto createFilter(String userId, SaveFilterRequest request) {
    String trimmedName = request.name().trim();
    if (filterRepository.existsDuplicateName(userId, trimmedName, null)) {
      throw new ConflictException("DUPLICATE_FILTER", "Filter name already exists");
    }

    UserEntity user = guard.requireUser(userId);
    CustomFilterEntity entity = new CustomFilterEntity();
    entity.setUser(user);
    entity.setName(trimmedName);
    entity.setConditionsJson(filterMapper.serializeConditions(request.conditions()));

    return filterMapper.toDto(filterRepository.saveAndFlush(entity));
  }

  @Transactional
  public CustomFilterDto updateFilter(
      String userId,
      String filterId,
      SaveFilterRequest request
  ) {
    CustomFilterEntity entity = guard.requireOwned(
        filterRepository.findById(filterId),
        f -> f.getUser().getId(),
        userId,
        "Custom filter"
    );
    guard.verifyVersion(entity.getVersion(), request.version(), "Custom filter");

    String trimmedName = request.name().trim();
    if (filterRepository.existsDuplicateName(userId, trimmedName, filterId)) {
      throw new ConflictException("DUPLICATE_FILTER", "Filter name already exists");
    }

    entity.setName(trimmedName);
    entity.setConditionsJson(filterMapper.serializeConditions(request.conditions()));
    return filterMapper.toDto(filterRepository.saveAndFlush(entity));
  }

  @Transactional
  public void deleteFilter(String userId, String filterId) {
    CustomFilterEntity entity = guard.requireOwned(
        filterRepository.findById(filterId),
        f -> f.getUser().getId(),
        userId,
        "Custom filter"
    );
    filterRepository.delete(entity);
    filterRepository.flush();
  }
}
