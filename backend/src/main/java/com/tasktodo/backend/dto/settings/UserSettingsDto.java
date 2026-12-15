package com.tasktodo.backend.dto.settings;

import java.time.Instant;

public record UserSettingsDto(
    String appName,
    String language,
    String dateFormat,
    int weekStartsOn,
    boolean confirmBeforeDelete,
    String themeMode,
    String accentColor,
    String defaultPriority,
    boolean showCompletedTasks,
    boolean shortcutsEnabled,
    int pomoFocusMin,
    int pomoShortMin,
    int pomoLongMin,
    int pomoLongInterval,
    boolean pomoAutoSwitch,
    boolean pomoSoundEnabled,
    Long version,
    Instant updatedAt
) {}
