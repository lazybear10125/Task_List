package com.tasktodo.backend.service;

import com.tasktodo.backend.dto.settings.UpdateUserSettingsRequest;
import com.tasktodo.backend.dto.settings.UserSettingsDto;
import com.tasktodo.backend.entity.UserEntity;
import com.tasktodo.backend.entity.UserSettingsEntity;
import com.tasktodo.backend.mapper.SettingsMapper;
import com.tasktodo.backend.repository.UserSettingsRepository;
import java.time.Instant;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class SettingsService {

  private final UserSettingsRepository settingsRepository;
  private final ResourceGuard guard;
  private final SettingsMapper settingsMapper;

  public SettingsService(
      UserSettingsRepository settingsRepository,
      ResourceGuard guard,
      SettingsMapper settingsMapper
  ) {
    this.settingsRepository = settingsRepository;
    this.guard = guard;
    this.settingsMapper = settingsMapper;
  }

  @Transactional
  public UserSettingsDto getSettings(String userId) {
    UserSettingsEntity entity = settingsRepository
        .findById(userId)
        .orElseGet(() -> createAndSaveDefault(userId));
    return settingsMapper.toDto(entity);
  }

  @Transactional
  public UserSettingsDto updateSettings(String userId, UpdateUserSettingsRequest request) {
    UserSettingsEntity entity = settingsRepository
        .findById(userId)
        .orElseGet(() -> createAndSaveDefault(userId));

    guard.verifyVersion(entity.getVersion(), request.version(), "Settings");

    if (request.appName() != null) {
      String trimmed = request.appName().trim();
      entity.setAppName(trimmed.isEmpty() ? "Task_Todo" : trimmed);
    }
    if (request.language() != null) {
      entity.setLanguage(request.language());
    }
    if (request.dateFormat() != null) {
      entity.setDateFormat(request.dateFormat().trim());
    }
    if (request.weekStartsOn() != null) {
      entity.setWeekStartsOn(request.weekStartsOn());
    }
    if (request.confirmBeforeDelete() != null) {
      entity.setConfirmBeforeDelete(request.confirmBeforeDelete());
    }
    if (request.themeMode() != null) {
      entity.setThemeMode(request.themeMode());
    }
    if (request.accentColor() != null) {
      entity.setAccentColor(request.accentColor());
    }
    if (request.defaultPriority() != null) {
      entity.setDefaultPriority(request.defaultPriority());
    }
    if (request.showCompletedTasks() != null) {
      entity.setShowCompletedTasks(request.showCompletedTasks());
    }
    if (request.shortcutsEnabled() != null) {
      entity.setShortcutsEnabled(request.shortcutsEnabled());
    }
    if (request.pomoFocusMin() != null) {
      entity.setPomoFocusMin(request.pomoFocusMin());
    }
    if (request.pomoShortMin() != null) {
      entity.setPomoShortMin(request.pomoShortMin());
    }
    if (request.pomoLongMin() != null) {
      entity.setPomoLongMin(request.pomoLongMin());
    }
    if (request.pomoLongInterval() != null) {
      entity.setPomoLongInterval(request.pomoLongInterval());
    }
    if (request.pomoAutoSwitch() != null) {
      entity.setPomoAutoSwitch(request.pomoAutoSwitch());
    }
    if (request.pomoSoundEnabled() != null) {
      entity.setPomoSoundEnabled(request.pomoSoundEnabled());
    }

    UserSettingsEntity saved = settingsRepository.saveAndFlush(entity);
    return settingsMapper.toDto(saved);
  }

  @Transactional
  public UserSettingsDto resetSettings(String userId) {
    UserSettingsEntity entity = settingsRepository
        .findById(userId)
        .orElseGet(() -> createAndSaveDefault(userId));

    entity.setAppName("Task_Todo");
    entity.setLanguage("en");
    entity.setDateFormat("MMM D, YYYY");
    entity.setWeekStartsOn(1);
    entity.setConfirmBeforeDelete(false);
    entity.setThemeMode("light");
    entity.setAccentColor("#2563eb");
    entity.setDefaultPriority("none");
    entity.setShowCompletedTasks(true);
    entity.setShortcutsEnabled(true);
    entity.setPomoFocusMin(25);
    entity.setPomoShortMin(5);
    entity.setPomoLongMin(15);
    entity.setPomoLongInterval(4);
    entity.setPomoAutoSwitch(false);
    entity.setPomoSoundEnabled(true);
    entity.setUpdatedAt(Instant.now());

    return settingsMapper.toDto(settingsRepository.saveAndFlush(entity));
  }

  private UserSettingsEntity createAndSaveDefault(String userId) {
    UserEntity user = guard.requireUser(userId);
    return settingsRepository.saveAndFlush(UserSettingsEntity.createDefault(user));
  }
}
