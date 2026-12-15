package com.tasktodo.backend.dto.task;

public record SubtaskDto(
    String id,
    String title,
    boolean completed,
    int position
) {}
