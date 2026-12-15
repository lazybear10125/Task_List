package com.tasktodo.backend.dto.filter;

import java.util.List;

public record FilterConditionsDto(
    String keyword,
    List<String> priorities,
    List<String> groupIds,
    List<String> tagIds,
    String completion,
    String dueFilter,
    Boolean pinnedOnly
) {
  public static FilterConditionsDto empty() {
    return new FilterConditionsDto("", List.of(), List.of(), List.of(), "all", "all", false);
  }
}
