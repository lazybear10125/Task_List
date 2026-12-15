package com.tasktodo.backend.controller;

import com.tasktodo.backend.dto.common.ApiResponse;
import com.tasktodo.backend.dto.workspace.WorkspaceBootstrapDto;
import com.tasktodo.backend.security.SecurityUtils;
import com.tasktodo.backend.service.WorkspaceService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/workspace")
@Tag(name = "Workspace", description = "Initial workspace bootstrap data")
public class WorkspaceController {

  private final WorkspaceService workspaceService;

  public WorkspaceController(WorkspaceService workspaceService) {
    this.workspaceService = workspaceService;
  }

  @GetMapping("/bootstrap")
  @Operation(summary = "Fetch full initial workspace snapshot for the current user")
  public ResponseEntity<ApiResponse<WorkspaceBootstrapDto>> bootstrap() {
    return ResponseEntity.ok(
        ApiResponse.ok(workspaceService.getBootstrap(SecurityUtils.currentUserId()))
    );
  }
}
