package com.tasktodo.backend.controller;

import com.tasktodo.backend.dto.common.ApiResponse;
import com.tasktodo.backend.dto.common.PagedResponse;
import com.tasktodo.backend.dto.pomodoro.CreatePomodoroSessionRequest;
import com.tasktodo.backend.dto.pomodoro.PomodoroSessionDto;
import com.tasktodo.backend.security.SecurityUtils;
import com.tasktodo.backend.service.PomodoroService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/pomodoro/sessions")
@Tag(name = "Pomodoro", description = "Record and query completed Pomodoro focus/break sessions")
public class PomodoroController {

  private final PomodoroService pomodoroService;

  public PomodoroController(PomodoroService pomodoroService) {
    this.pomodoroService = pomodoroService;
  }

  @GetMapping
  @Operation(summary = "List Pomodoro sessions with date filtering and pagination")
  public ResponseEntity<ApiResponse<PagedResponse<PomodoroSessionDto>>> listSessions(
      @RequestParam(required = false) String from,
      @RequestParam(required = false) String to,
      @RequestParam(defaultValue = "0") int page,
      @RequestParam(defaultValue = "50") int size
  ) {
    return ResponseEntity.ok(
        ApiResponse.ok(
            pomodoroService.getSessions(SecurityUtils.currentUserId(), from, to, page, size)
        )
    );
  }

  @PostMapping
  @Operation(summary = "Record a completed Pomodoro session optionally linked to a Task")
  public ResponseEntity<ApiResponse<PomodoroSessionDto>> createSession(
      @Valid @RequestBody CreatePomodoroSessionRequest request
  ) {
    return ResponseEntity.status(HttpStatus.CREATED)
        .body(
            ApiResponse.ok(
                pomodoroService.createSession(SecurityUtils.currentUserId(), request)
            )
        );
  }
}
