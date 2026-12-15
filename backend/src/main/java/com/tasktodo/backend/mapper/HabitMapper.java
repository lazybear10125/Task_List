package com.tasktodo.backend.mapper;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.tasktodo.backend.dto.habit.HabitDto;
import com.tasktodo.backend.entity.HabitEntity;
import java.util.List;
import org.springframework.stereotype.Component;

@Component
public class HabitMapper {

  private static final List<Integer> ALL_DAYS = List.of(1, 2, 3, 4, 5, 6, 0);
  private final ObjectMapper objectMapper;

  public HabitMapper(ObjectMapper objectMapper) {
    this.objectMapper = objectMapper;
  }

  public String serializeDays(List<Integer> days) {
    try {
      return objectMapper.writeValueAsString(days == null ? ALL_DAYS : days);
    } catch (JsonProcessingException ex) {
      throw new IllegalStateException("Failed to serialize daysOfWeek", ex);
    }
  }

  public List<Integer> deserializeDays(String json) {
    if (json == null || json.isBlank()) {
      return ALL_DAYS;
    }
    try {
      return objectMapper.readValue(json, new TypeReference<>() {});
    } catch (JsonProcessingException ex) {
      return ALL_DAYS;
    }
  }

  public HabitDto toDto(HabitEntity entity) {
    List<String> completedDates = entity.getLogs() == null
        ? List.of()
        : entity.getLogs().stream()
            .map(log -> log.getId().getDateKey())
            .sorted()
            .toList();

    return new HabitDto(
        entity.getId(),
        entity.getName(),
        entity.getDescription(),
        entity.getGoal(),
        entity.getFrequency(),
        deserializeDays(entity.getDaysOfWeekJson()),
        entity.getColor(),
        entity.getCreatedDate(),
        completedDates,
        entity.getVersion(),
        entity.getUpdatedAt()
    );
  }
}
