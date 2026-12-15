package com.tasktodo.backend.repository;

import com.tasktodo.backend.entity.HabitEntity;
import java.util.List;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface HabitRepository extends JpaRepository<HabitEntity, String> {

  @EntityGraph(attributePaths = {"logs"})
  List<HabitEntity> findAllByUserIdOrderByCreatedAtAsc(String userId);

  @Query(
      "SELECT COUNT(h) > 0 FROM HabitEntity h WHERE h.user.id = :userId AND LOWER(TRIM(h.name)) = LOWER(TRIM(:name)) AND (:excludeId IS NULL OR h.id <> :excludeId)"
  )
  boolean existsDuplicateName(
      @Param("userId") String userId,
      @Param("name") String name,
      @Param("excludeId") String excludeId
  );
}
