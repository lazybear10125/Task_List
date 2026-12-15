package com.tasktodo.backend.service;

import com.tasktodo.backend.dto.auth.AuthResponse;
import com.tasktodo.backend.dto.auth.LoginRequest;
import com.tasktodo.backend.dto.auth.RefreshTokenRequest;
import com.tasktodo.backend.dto.auth.RegisterRequest;
import com.tasktodo.backend.dto.auth.UserDto;
import com.tasktodo.backend.entity.UserEntity;
import com.tasktodo.backend.entity.UserSettingsEntity;
import com.tasktodo.backend.exception.ConflictException;
import com.tasktodo.backend.exception.UnauthorizedException;
import com.tasktodo.backend.mapper.UserMapper;
import com.tasktodo.backend.repository.UserRepository;
import com.tasktodo.backend.repository.UserSettingsRepository;
import com.tasktodo.backend.security.JwtService;
import io.jsonwebtoken.Claims;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

  private final UserRepository userRepository;
  private final UserSettingsRepository settingsRepository;
  private final PasswordEncoder passwordEncoder;
  private final JwtService jwtService;
  private final UserMapper userMapper;

  public AuthService(
      UserRepository userRepository,
      UserSettingsRepository settingsRepository,
      PasswordEncoder passwordEncoder,
      JwtService jwtService,
      UserMapper userMapper
  ) {
    this.userRepository = userRepository;
    this.settingsRepository = settingsRepository;
    this.passwordEncoder = passwordEncoder;
    this.jwtService = jwtService;
    this.userMapper = userMapper;
  }

  @Transactional
  public AuthResponse register(RegisterRequest request) {
    String normalizedEmail = request.email().trim().toLowerCase();
    if (userRepository.existsByNormalizedEmail(normalizedEmail)) {
      throw new ConflictException("EMAIL_EXISTS", "Email is already registered");
    }

    UserEntity user = new UserEntity();
    user.setEmail(normalizedEmail);
    user.setDisplayName(request.displayName().trim());
    user.setPasswordHash(passwordEncoder.encode(request.password()));
    user.setTokenVersion(0L);
    UserEntity saved = userRepository.save(user);

    UserSettingsEntity defaultSettings = UserSettingsEntity.createDefault(saved);
    settingsRepository.save(defaultSettings);

    return issueTokens(saved);
  }

  @Transactional(readOnly = true)
  public AuthResponse login(LoginRequest request) {
    String normalizedEmail = request.email().trim().toLowerCase();
    UserEntity user = userRepository
        .findByNormalizedEmail(normalizedEmail)
        .orElseThrow(() -> new UnauthorizedException("Invalid email or password"));

    if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
      throw new UnauthorizedException("Invalid email or password");
    }

    return issueTokens(user);
  }

  @Transactional(readOnly = true)
  public AuthResponse refresh(RefreshTokenRequest request) {
    Claims claims = jwtService.parseAndValidate(
        request.refreshToken().trim(),
        JwtService.TOKEN_TYPE_REFRESH
    );
    String userId = claims.getSubject();
    long claimedVersion = jwtService.extractTokenVersion(claims);

    UserEntity user = userRepository
        .findById(userId)
        .orElseThrow(() -> new UnauthorizedException("Session no longer valid"));

    if (user.getTokenVersion() == null || user.getTokenVersion() != claimedVersion) {
      throw new UnauthorizedException("Refresh token has been revoked");
    }

    return issueTokens(user);
  }

  @Transactional
  public void logout(String userId) {
    UserEntity user = userRepository
        .findById(userId)
        .orElseThrow(() -> new UnauthorizedException("Authentication required"));
    long nextVersion = (user.getTokenVersion() == null ? 0L : user.getTokenVersion()) + 1L;
    user.setTokenVersion(nextVersion);
    userRepository.save(user);
  }

  @Transactional(readOnly = true)
  public UserDto getCurrentUser(String userId) {
    UserEntity user = userRepository
        .findById(userId)
        .orElseThrow(() -> new UnauthorizedException("Authentication required"));
    return userMapper.toDto(user);
  }

  private AuthResponse issueTokens(UserEntity user) {
    return new AuthResponse(
        jwtService.generateAccessToken(user),
        jwtService.generateRefreshToken(user),
        "Bearer",
        jwtService.getAccessExpirationSeconds(),
        userMapper.toDto(user)
    );
  }
}
