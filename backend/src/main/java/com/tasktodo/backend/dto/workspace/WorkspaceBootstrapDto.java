package com.tasktodo.backend.dto.workspace;

import com.tasktodo.backend.dto.filter.CustomFilterDto;
import com.tasktodo.backend.dto.group.GroupDto;
import com.tasktodo.backend.dto.habit.HabitDto;
import com.tasktodo.backend.dto.pomodoro.PomodoroSessionDto;
import com.tasktodo.backend.dto.settings.UserSettingsDto;
import com.tasktodo.backend.dto.tag.TagDto;
import java.util.List;

public record WorkspaceBootstrapDto(
    List<GroupDto> groups,
    List<TagDto> tags,
    List<CustomFilterDto> customFilters,
    List<HabitDto> habits,
    List<PomodoroSessionDto> pomodoroSessions,
    UserSettingsDto settings
) {}
