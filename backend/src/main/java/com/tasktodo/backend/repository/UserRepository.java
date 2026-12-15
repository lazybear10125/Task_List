package com.tasktodo.backend.repository;

import com.tasktodo.backend.entity.UserEntity;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface UserRepository extends JpaRepository<UserEntity, String> {

  @Query("SELECT u FROM UserEntity u WHERE LOWER(TRIM(u.email)) = LOWER(TRIM(:email))")
  Optional<UserEntity> findByNormalizedEmail(@Param("email") String email);

  @Query(
      "SELECT COUNT(u) > 0 FROM UserEntity u WHERE LOWER(TRIM(u.email)) = LOWER(TRIM(:email))"
  )
  boolean existsByNormalizedEmail(@Param("email") String email);
}
