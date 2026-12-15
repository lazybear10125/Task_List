package com.tasktodo.backend.service;

import com.tasktodo.backend.entity.UserEntity;
import com.tasktodo.backend.exception.ConflictException;
import com.tasktodo.backend.exception.ForbiddenException;
import com.tasktodo.backend.exception.ResourceNotFoundException;
import com.tasktodo.backend.exception.UnauthorizedException;
import com.tasktodo.backend.repository.UserRepository;
import java.util.Objects;
import java.util.Optional;
import java.util.function.Function;
import org.springframework.stereotype.Component;

@Component
public class ResourceGuard {

  private final UserRepository userRepository;

  public ResourceGuard(UserRepository userRepository) {
    this.userRepository = userRepository;
  }

  public UserEntity requireUser(String userId) {
    return userRepository
        .findById(userId)
        .orElseThrow(() -> new UnauthorizedException("User account not found"));
  }

  public <T> T requireOwned(
      Optional<T> entityOpt,
      Function<T, String> ownerIdGetter,
      String currentUserId,
      String resourceName
  ) {
    T entity = entityOpt.orElseThrow(() ->
        new ResourceNotFoundException(resourceName + " not found")
    );
    String ownerId = ownerIdGetter.apply(entity);
    if (!Objects.equals(ownerId, currentUserId)) {
      throw new ForbiddenException("You do not have access to this " + resourceName.toLowerCase());
    }
    return entity;
  }

  public void verifyVersion(Long currentVersion, Long expectedVersion, String resourceName) {
    if (expectedVersion != null && !Objects.equals(currentVersion, expectedVersion)) {
      throw new ConflictException(
          "VERSION_CONFLICT",
          resourceName + " has been modified by another request. Please refresh."
      );
    }
  }
}
