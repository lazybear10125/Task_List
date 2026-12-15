package com.tasktodo.backend.mapper;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.tasktodo.backend.dto.filter.CustomFilterDto;
import com.tasktodo.backend.dto.filter.FilterConditionsDto;
import com.tasktodo.backend.entity.CustomFilterEntity;
import java.util.List;
import org.springframework.stereotype.Component;

@Component
public class FilterMapper {

  private final ObjectMapper objectMapper;

  public FilterMapper(ObjectMapper objectMapper) {
    this.objectMapper = objectMapper;
  }

  public FilterConditionsDto normalizeConditions(FilterConditionsDto input) {
    if (input == null) {
      return FilterConditionsDto.empty();
    }
    return new FilterConditionsDto(
        input.keyword() == null ? "" : input.keyword(),
        input.priorities() == null ? List.of() : List.copyOf(input.priorities()),
        input.groupIds() == null ? List.of() : List.copyOf(input.groupIds()),
        input.tagIds() == null ? List.of() : List.copyOf(input.tagIds()),
        input.completion() == null || input.completion().isBlank() ? "all" : input.completion(),
        input.dueFilter() == null || input.dueFilter().isBlank() ? "all" : input.dueFilter(),
        Boolean.TRUE.equals(input.pinnedOnly())
    );
  }

  public String serializeConditions(FilterConditionsDto conditions) {
    try {
      return objectMapper.writeValueAsString(normalizeConditions(conditions));
    } catch (JsonProcessingException ex) {
      throw new IllegalStateException("Failed to serialize filter conditions", ex);
    }
  }

  public FilterConditionsDto deserializeConditions(String json) {
    if (json == null || json.isBlank()) {
      return FilterConditionsDto.empty();
    }
    try {
      return normalizeConditions(objectMapper.readValue(json, FilterConditionsDto.class));
    } catch (JsonProcessingException ex) {
      return FilterConditionsDto.empty();
    }
  }

  public CustomFilterDto toDto(CustomFilterEntity entity) {
    return new CustomFilterDto(
        entity.getId(),
        entity.getName(),
        deserializeConditions(entity.getConditionsJson()),
        entity.getVersion(),
        entity.getCreatedAt(),
        entity.getUpdatedAt()
    );
  }
}
