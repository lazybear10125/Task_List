package com.tasktodo.backend.controller;

import com.tasktodo.backend.dto.common.ApiResponse;
import com.tasktodo.backend.dto.common.PagedResponse;
import com.tasktodo.backend.dto.task.CreateTaskRequest;
import com.tasktodo.backend.dto.task.MoveTaskRequest;
import com.tasktodo.backend.dto.task.PatchTaskRequest;
import com.tasktodo.backend.dto.task.SubtaskDto;
import com.tasktodo.backend.dto.task.TaskDto;
import com.tasktodo.backend.dto.task.ToggleSubtaskRequest;
import com.tasktodo.backend.dto.task.UpdateTaskRequest;
import com.tasktodo.backend.security.SecurityUtils;
import com.tasktodo.backend.service.TaskService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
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
@RequestMapping("/api/v1/tasks")
@Tag(name = "Tasks", description = "CRUD, move, subtasks, filtering and pagination for tasks")
public class TaskController {

  private final TaskService taskService;

  public TaskController(TaskService taskService) {
    this.taskService = taskService;
  }

  @GetMapping
  @Operation(summary = "List tasks with optional filtering and pagination")
  public ResponseEntity<ApiResponse<PagedResponse<TaskDto>>> listTasks(
      @RequestParam(required = false) String groupId,
      @RequestParam(required = false) Boolean completed,
      @RequestParam(required = false) String priority,
      @RequestParam(required = false) String tagId,
      @RequestParam(required = false) String q,
      @RequestParam(defaultValue = "0") int page,
      @RequestParam(defaultValue = "50") int size
  ) {
    return ResponseEntity.ok(
        ApiResponse.ok(
            taskService.getTasks(
                SecurityUtils.currentUserId(),
                groupId,
                completed,
                priority,
                tagId,
                q,
                page,
                size
            )
        )
    );
  }

  @GetMapping("/{taskId}")
  @Operation(summary = "Get a single task by ID")
  public ResponseEntity<ApiResponse<TaskDto>> getTask(@PathVariable String taskId) {
    return ResponseEntity.ok(
        ApiResponse.ok(taskService.getTaskById(SecurityUtils.currentUserId(), taskId))
    );
  }

  @PostMapping
  @Operation(summary = "Create a new task")
  public ResponseEntity<ApiResponse<TaskDto>> createTask(
      @Valid @RequestBody CreateTaskRequest request
  ) {
    return ResponseEntity.status(HttpStatus.CREATED)
        .body(ApiResponse.ok(taskService.createTask(SecurityUtils.currentUserId(), request)));
  }

  @PutMapping("/{taskId}")
  @Operation(summary = "Full update of a task with optimistic version check")
  public ResponseEntity<ApiResponse<TaskDto>> updateTask(
      @PathVariable String taskId,
      @Valid @RequestBody UpdateTaskRequest request
  ) {
    return ResponseEntity.ok(
        ApiResponse.ok(taskService.updateTask(SecurityUtils.currentUserId(), taskId, request))
    );
  }

  @PatchMapping("/{taskId}")
  @Operation(summary = "Partial update (pin, completed, dates, quadrant, tags, priority)")
  public ResponseEntity<ApiResponse<TaskDto>> patchTask(
      @PathVariable String taskId,
      @Valid @RequestBody PatchTaskRequest request
  ) {
    return ResponseEntity.ok(
        ApiResponse.ok(taskService.patchTask(SecurityUtils.currentUserId(), taskId, request))
    );
  }

  @PatchMapping("/{taskId}/move")
  @Operation(summary = "Move a task to another group/column")
  public ResponseEntity<ApiResponse<TaskDto>> moveTask(
      @PathVariable String taskId,
      @Valid @RequestBody MoveTaskRequest request
  ) {
    return ResponseEntity.ok(
        ApiResponse.ok(taskService.moveTask(SecurityUtils.currentUserId(), taskId, request))
    );
  }

  @PatchMapping("/{taskId}/subtasks/{subtaskId}")
  @Operation(summary = "Toggle or set completion status on a subtask")
  public ResponseEntity<ApiResponse<SubtaskDto>> toggleSubtask(
      @PathVariable String taskId,
      @PathVariable String subtaskId,
      @RequestBody(required = false) ToggleSubtaskRequest request
  ) {
    Boolean completed = request == null ? null : request.completed();
    return ResponseEntity.ok(
        ApiResponse.ok(
            taskService.toggleSubtask(
                SecurityUtils.currentUserId(),
                taskId,
                subtaskId,
                completed
            )
        )
    );
  }

  @DeleteMapping("/{taskId}")
  @Operation(summary = "Delete a task")
  public ResponseEntity<Void> deleteTask(@PathVariable String taskId) {
    taskService.deleteTask(SecurityUtils.currentUserId(), taskId);
    return ResponseEntity.noContent().build();
  }
}
