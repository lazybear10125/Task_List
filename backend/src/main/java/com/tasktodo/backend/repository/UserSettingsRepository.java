package com.tasktodo.backend.repository;

import com.tasktodo.backend.entity.UserSettingsEntity;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserSettingsRepository extends JpaRepository<UserSettingsEntity, String> {}
