package com.tasktodo.backend.controller;

import com.tasktodo.backend.dto.common.ApiResponse;
import com.tasktodo.backend.dto.filter.CustomFilterDto;
import com.tasktodo.backend.dto.filter.SaveFilterRequest;
import com.tasktodo.backend.security.SecurityUtils;
import com.tasktodo.backend.service.FilterService;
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
@RequestMapping("/api/v1/filters")
@Tag(name = "Custom Filters", description = "Save and manage custom multi-condition filters")
public class FilterController {

  private final FilterService filterService;

  public FilterController(FilterService filterService) {
    this.filterService = filterService;
  }

  @GetMapping
  @Operation(summary = "List saved custom filters")
  public ResponseEntity<ApiResponse<List<CustomFilterDto>>> listFilters() {
    return ResponseEntity.ok(
        ApiResponse.ok(filterService.getAllFilters(SecurityUtils.currentUserId()))
    );
  }

  @PostMapping
  @Operation(summary = "Create a custom filter")
  public ResponseEntity<ApiResponse<CustomFilterDto>> createFilter(
      @Valid @RequestBody SaveFilterRequest request
  ) {
    return ResponseEntity.status(HttpStatus.CREATED)
        .body(ApiResponse.ok(filterService.createFilter(SecurityUtils.currentUserId(), request)));
  }

  @PatchMapping("/{filterId}")
  @Operation(summary = "Update a custom filter")
  public ResponseEntity<ApiResponse<CustomFilterDto>> updateFilter(
      @PathVariable String filterId,
      @Valid @RequestBody SaveFilterRequest request
  ) {
    return ResponseEntity.ok(
        ApiResponse.ok(filterService.updateFilter(SecurityUtils.currentUserId(), filterId, request))
    );
  }

  @DeleteMapping("/{filterId}")
  @Operation(summary = "Delete a custom filter")
  public ResponseEntity<Void> deleteFilter(@PathVariable String filterId) {
    filterService.deleteFilter(SecurityUtils.currentUserId(), filterId);
    return ResponseEntity.noContent().build();
  }
}
