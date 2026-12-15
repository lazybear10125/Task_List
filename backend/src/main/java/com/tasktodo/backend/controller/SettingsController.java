package com.tasktodo.backend.controller;

import com.tasktodo.backend.dto.common.ApiResponse;
import com.tasktodo.backend.dto.settings.UpdateUserSettingsRequest;
import com.tasktodo.backend.dto.settings.UserSettingsDto;
import com.tasktodo.backend.security.SecurityUtils;
import com.tasktodo.backend.service.SettingsService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/settings")
@Tag(name = "Settings", description = "Workspace and Pomodoro user preferences")
public class SettingsController {

  private final SettingsService settingsService;

  public SettingsController(SettingsService settingsService) {
    this.settingsService = settingsService;
  }

  @GetMapping
  @Operation(summary = "Get settings for current user")
  public ResponseEntity<ApiResponse<UserSettingsDto>> getSettings() {
    return ResponseEntity.ok(
        ApiResponse.ok(settingsService.getSettings(SecurityUtils.currentUserId()))
    );
  }

  @PatchMapping
  @Operation(summary = "Partially update settings for current user")
  public ResponseEntity<ApiResponse<UserSettingsDto>> updateSettings(
      @Valid @RequestBody UpdateUserSettingsRequest request
  ) {
    return ResponseEntity.ok(
        ApiResponse.ok(settingsService.updateSettings(SecurityUtils.currentUserId(), request))
    );
  }

  @PostMapping("/reset")
  @Operation(summary = "Reset settings to defaults")
  public ResponseEntity<ApiResponse<UserSettingsDto>> resetSettings() {
    return ResponseEntity.ok(
        ApiResponse.ok(settingsService.resetSettings(SecurityUtils.currentUserId()))
    );
  }
}
