package com.tasktodo.backend.controller;

import com.tasktodo.backend.dto.common.ApiResponse;
import com.tasktodo.backend.dto.group.CreateGroupRequest;
import com.tasktodo.backend.dto.group.GroupDto;
import com.tasktodo.backend.dto.group.UpdateGroupRequest;
import com.tasktodo.backend.security.SecurityUtils;
import com.tasktodo.backend.service.GroupService;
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
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/groups")
@Tag(name = "Groups", description = "Manage task groups/lists")
public class GroupController {

  private final GroupService groupService;

  public GroupController(GroupService groupService) {
    this.groupService = groupService;
  }

  @GetMapping
  @Operation(summary = "List all groups for the authenticated user")
  public ResponseEntity<ApiResponse<List<GroupDto>>> listGroups(
      @RequestParam(defaultValue = "false") boolean includeTasks
  ) {
    return ResponseEntity.ok(
        ApiResponse.ok(groupService.getAllGroups(SecurityUtils.currentUserId(), includeTasks))
    );
  }

  @PostMapping
  @Operation(summary = "Create a new group")
  public ResponseEntity<ApiResponse<GroupDto>> createGroup(
      @Valid @RequestBody CreateGroupRequest request
  ) {
    return ResponseEntity.status(HttpStatus.CREATED)
        .body(ApiResponse.ok(groupService.createGroup(SecurityUtils.currentUserId(), request)));
  }

  @PatchMapping("/{groupId}")
  @Operation(summary = "Rename/update a group with optimistic version check")
  public ResponseEntity<ApiResponse<GroupDto>> updateGroup(
      @PathVariable String groupId,
      @Valid @RequestBody UpdateGroupRequest request
  ) {
    return ResponseEntity.ok(
        ApiResponse.ok(groupService.updateGroup(SecurityUtils.currentUserId(), groupId, request))
    );
  }

  @DeleteMapping("/{groupId}")
  @Operation(
      summary = "Delete a group; blocks with 409 if non-empty unless targetGroupId or force=true is provided"
  )
  public ResponseEntity<Void> deleteGroup(
      @PathVariable String groupId,
      @RequestParam(required = false) String targetGroupId,
      @RequestParam(defaultValue = "false") boolean force
  ) {
    groupService.deleteGroup(SecurityUtils.currentUserId(), groupId, targetGroupId, force);
    return ResponseEntity.noContent().build();
  }

  @PostMapping("/reset-default")
  @Operation(summary = "Reset workspace groups and starter tasks to defaults")
  public ResponseEntity<ApiResponse<List<GroupDto>>> resetDefaultGroups() {
    return ResponseEntity.ok(
        ApiResponse.ok(groupService.resetDefaultGroups(SecurityUtils.currentUserId()))
    );
  }
}
