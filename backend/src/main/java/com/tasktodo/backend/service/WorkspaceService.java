package com.tasktodo.backend.service;

import com.tasktodo.backend.dto.pomodoro.PomodoroSessionDto;
import com.tasktodo.backend.dto.workspace.WorkspaceBootstrapDto;
import com.tasktodo.backend.mapper.PomodoroMapper;
import com.tasktodo.backend.repository.PomodoroSessionRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class WorkspaceService {

  private final GroupService groupService;
  private final TagService tagService;
  private final FilterService filterService;
  private final HabitService habitService;
  private final SettingsService settingsService;
  private final PomodoroSessionRepository pomodoroSessionRepository;
  private final PomodoroMapper pomodoroMapper;

  public WorkspaceService(
      GroupService groupService,
      TagService tagService,
      FilterService filterService,
      HabitService habitService,
      SettingsService settingsService,
      PomodoroSessionRepository pomodoroSessionRepository,
      PomodoroMapper pomodoroMapper
  ) {
    this.groupService = groupService;
    this.tagService = tagService;
    this.filterService = filterService;
    this.habitService = habitService;
    this.settingsService = settingsService;
    this.pomodoroSessionRepository = pomodoroSessionRepository;
    this.pomodoroMapper = pomodoroMapper;
  }

  @Transactional
  public WorkspaceBootstrapDto getBootstrap(String userId) {
    List<PomodoroSessionDto> sessions = pomodoroSessionRepository
        .findAllByUserIdOrderByCompletedAtDesc(userId)
        .stream()
        .map(pomodoroMapper::toDto)
        .toList();

    return new WorkspaceBootstrapDto(
        groupService.getAllGroups(userId, true),
        tagService.getAllTags(userId),
        filterService.getAllFilters(userId),
        habitService.getAllHabits(userId, null, null),
        sessions,
        settingsService.getSettings(userId)
    );
  }
}
