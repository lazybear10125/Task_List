package com.tasktodo.backend.dto.settings;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record UpdateUserSettingsRequest(
    @Size(max = 30, message = "appName must be at most 30 characters")
    String appName,

    @Pattern(regexp = "^(en|vi)$", message = "Language must be en or vi")
    String language,

    @Size(min = 1, max = 30, message = "dateFormat must be 1 to 30 characters")
    String dateFormat,

    @Min(value = 0, message = "weekStartsOn must be 0 or 1")
    @Max(value = 1, message = "weekStartsOn must be 0 or 1")
    Integer weekStartsOn,

    Boolean confirmBeforeDelete,

    @Pattern(regexp = "^(light|dark|system)$", message = "themeMode must be light, dark, or system")
    String themeMode,

    @Pattern(regexp = "^#[0-9a-fA-F]{6}$", message = "accentColor must be valid hex")
    String accentColor,

    @Pattern(regexp = "^(none|low|medium|high)$", message = "defaultPriority invalid")
    String defaultPriority,

    Boolean showCompletedTasks,
    Boolean shortcutsEnabled,

    @Min(value = 1, message = "pomoFocusMin must be between 1 and 180")
    @Max(value = 180, message = "pomoFocusMin must be between 1 and 180")
    Integer pomoFocusMin,

    @Min(value = 1, message = "pomoShortMin must be between 1 and 60")
    @Max(value = 60, message = "pomoShortMin must be between 1 and 60")
    Integer pomoShortMin,

    @Min(value = 1, message = "pomoLongMin must be between 1 and 60")
    @Max(value = 60, message = "pomoLongMin must be between 1 and 60")
    Integer pomoLongMin,

    @Min(value = 2, message = "pomoLongInterval must be between 2 and 8")
    @Max(value = 8, message = "pomoLongInterval must be between 2 and 8")
    Integer pomoLongInterval,

    Boolean pomoAutoSwitch,
    Boolean pomoSoundEnabled,
    Long version
) {}
