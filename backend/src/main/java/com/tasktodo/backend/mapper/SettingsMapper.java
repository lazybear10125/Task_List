package com.tasktodo.backend.mapper;

import com.tasktodo.backend.dto.settings.UserSettingsDto;
import com.tasktodo.backend.entity.UserSettingsEntity;
import org.springframework.stereotype.Component;

@Component
public class SettingsMapper {

  public UserSettingsDto toDto(UserSettingsEntity entity) {
    return new UserSettingsDto(
        entity.getAppName(),
        entity.getLanguage(),
        entity.getDateFormat(),
        entity.getWeekStartsOn(),
        entity.isConfirmBeforeDelete(),
        entity.getThemeMode(),
        entity.getAccentColor(),
        entity.getDefaultPriority(),
        entity.isShowCompletedTasks(),
        entity.isShortcutsEnabled(),
        entity.getPomoFocusMin(),
        entity.getPomoShortMin(),
        entity.getPomoLongMin(),
        entity.getPomoLongInterval(),
        entity.isPomoAutoSwitch(),
        entity.isPomoSoundEnabled(),
        entity.getVersion(),
        entity.getUpdatedAt()
    );
  }
}
