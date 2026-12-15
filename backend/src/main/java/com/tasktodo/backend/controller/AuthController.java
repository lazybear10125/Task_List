package com.tasktodo.backend.controller;

import com.tasktodo.backend.dto.auth.AuthResponse;
import com.tasktodo.backend.dto.auth.LoginRequest;
import com.tasktodo.backend.dto.auth.RefreshTokenRequest;
import com.tasktodo.backend.dto.auth.RegisterRequest;
import com.tasktodo.backend.dto.auth.UserDto;
import com.tasktodo.backend.dto.common.ApiResponse;
import com.tasktodo.backend.security.SecurityUtils;
import com.tasktodo.backend.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/auth")
@Tag(name = "Authentication", description = "Register, login, refresh, logout and current profile")
public class AuthController {

  private final AuthService authService;

  public AuthController(AuthService authService) {
    this.authService = authService;
  }

  @PostMapping("/register")
  @Operation(summary = "Register a new user account")
  public ResponseEntity<ApiResponse<AuthResponse>> register(
      @Valid @RequestBody RegisterRequest request
  ) {
    return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(authService.register(request)));
  }

  @PostMapping("/login")
  @Operation(summary = "Authenticate with email and password")
  public ResponseEntity<ApiResponse<AuthResponse>> login(
      @Valid @RequestBody LoginRequest request
  ) {
    return ResponseEntity.ok(ApiResponse.ok(authService.login(request)));
  }

  @PostMapping("/refresh")
  @Operation(summary = "Exchange a valid refresh token for new JWT tokens")
  public ResponseEntity<ApiResponse<AuthResponse>> refresh(
      @Valid @RequestBody RefreshTokenRequest request
  ) {
    return ResponseEntity.ok(ApiResponse.ok(authService.refresh(request)));
  }

  @PostMapping("/logout")
  @Operation(summary = "Revoke active JWT sessions for the current user")
  public ResponseEntity<Void> logout() {
    authService.logout(SecurityUtils.currentUserId());
    return ResponseEntity.noContent().build();
  }

  @GetMapping("/me")
  @Operation(summary = "Get current authenticated user profile")
  public ResponseEntity<ApiResponse<UserDto>> me() {
    return ResponseEntity.ok(ApiResponse.ok(authService.getCurrentUser(SecurityUtils.currentUserId())));
  }
}
