package com.tasktodo.backend.controller;

import com.tasktodo.backend.dto.common.ApiResponse;
import com.tasktodo.backend.dto.tag.CreateTagRequest;
import com.tasktodo.backend.dto.tag.TagDto;
import com.tasktodo.backend.dto.tag.UpdateTagRequest;
import com.tasktodo.backend.security.SecurityUtils;
import com.tasktodo.backend.service.TagService;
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
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/tags")
@Tag(name = "Tags", description = "Manage user tags")
public class TagController {

  private final TagService tagService;

  public TagController(TagService tagService) {
    this.tagService = tagService;
  }

  @GetMapping
  @Operation(summary = "List all tags for current user")
  public ResponseEntity<ApiResponse<List<TagDto>>> listTags() {
    return ResponseEntity.ok(ApiResponse.ok(tagService.getAllTags(SecurityUtils.currentUserId())));
  }

  @PostMapping
  @Operation(summary = "Create a tag")
  public ResponseEntity<ApiResponse<TagDto>> createTag(@Valid @RequestBody CreateTagRequest request) {
    return ResponseEntity.status(HttpStatus.CREATED)
        .body(ApiResponse.ok(tagService.createTag(SecurityUtils.currentUserId(), request)));
  }

  @PatchMapping("/{tagId}")
  @Operation(summary = "Update a tag")
  public ResponseEntity<ApiResponse<TagDto>> updateTag(
      @PathVariable String tagId,
      @Valid @RequestBody UpdateTagRequest request
  ) {
    return ResponseEntity.ok(
        ApiResponse.ok(tagService.updateTag(SecurityUtils.currentUserId(), tagId, request))
    );
  }

  @DeleteMapping("/{tagId}")
  @Operation(summary = "Delete a tag without deleting associated tasks")
  public ResponseEntity<Void> deleteTag(@PathVariable String tagId) {
    tagService.deleteTag(SecurityUtils.currentUserId(), tagId);
    return ResponseEntity.noContent().build();
  }
}
