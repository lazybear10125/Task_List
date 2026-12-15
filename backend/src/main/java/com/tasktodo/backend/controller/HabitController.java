package com.tasktodo.backend.controller;

import com.tasktodo.backend.dto.common.ApiResponse;
import com.tasktodo.backend.dto.habit.CreateHabitRequest;
import com.tasktodo.backend.dto.habit.HabitDto;
import com.tasktodo.backend.dto.habit.HabitLogDto;
import com.tasktodo.backend.dto.habit.ToggleHabitLogRequest;
import com.tasktodo.backend.dto.habit.UpdateHabitRequest;
import com.tasktodo.backend.security.SecurityUtils;
import com.tasktodo.backend.service.HabitService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/habits")
@Tag(name = "Habits", description = "Manage habits and daily habit completion logs")
public class HabitController {

  private final HabitService habitService;

  public HabitController(HabitService habitService) {
    this.habitService = habitService;
  }

  @GetMapping
  @Operation(summary = "List habits and completion logs optionally filtered by date range")
  public ResponseEntity<ApiResponse<List<HabitDto>>> listHabits(
      @RequestParam(required = false) String from,
      @RequestParam(required = false) String to
  ) {
    return ResponseEntity.ok(
        ApiResponse.ok(habitService.getAllHabits(SecurityUtils.currentUserId(), from, to))
    );
  }

  @PostMapping
  @Operation(summary = "Create a new habit")
  public ResponseEntity<ApiResponse<HabitDto>> createHabit(
      @Valid @RequestBody CreateHabitRequest request
  ) {
    return ResponseEntity.status(HttpStatus.CREATED)
        .body(ApiResponse.ok(habitService.createHabit(SecurityUtils.currentUserId(), request)));
  }

  @PatchMapping("/{habitId}")
  @Operation(summary = "Update an existing habit")
  public ResponseEntity<ApiResponse<HabitDto>> updateHabit(
      @PathVariable String habitId,
      @Valid @RequestBody UpdateHabitRequest request
  ) {
    return ResponseEntity.ok(
        ApiResponse.ok(habitService.updateHabit(SecurityUtils.currentUserId(), habitId, request))
    );
  }

  @DeleteMapping("/{habitId}")
  @Operation(summary = "Delete a habit and its logs")
  public ResponseEntity<Void> deleteHabit(@PathVariable String habitId) {
    habitService.deleteHabit(SecurityUtils.currentUserId(), habitId);
    return ResponseEntity.noContent().build();
  }

  @PutMapping("/{habitId}/logs/{dateKey}")
  @Operation(summary = "Idempotently mark or unmark habit completion for a date")
  public ResponseEntity<ApiResponse<HabitLogDto>> setHabitLog(
      @PathVariable String habitId,
      @PathVariable String dateKey,
      @Valid @RequestBody ToggleHabitLogRequest request
  ) {
    return ResponseEntity.ok(
        ApiResponse.ok(
            habitService.setHabitLog(
                SecurityUtils.currentUserId(),
                habitId,
                dateKey,
                request.completed()
            )
        )
    );
  }
}
