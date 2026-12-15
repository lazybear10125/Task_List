package com.tasktodo.backend.mapper;

import com.tasktodo.backend.dto.auth.UserDto;
import com.tasktodo.backend.entity.UserEntity;
import org.springframework.stereotype.Component;

@Component
public class UserMapper {

  public UserDto toDto(UserEntity entity) {
    return new UserDto(
        entity.getId(),
        entity.getEmail(),
        entity.getDisplayName(),
        entity.getCreatedAt()
    );
  }
}
