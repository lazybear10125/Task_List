package com.tasktodo.backend.repository;

import com.tasktodo.backend.entity.TaskEntity;
import java.util.List;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface TaskRepository
    extends JpaRepository<TaskEntity, String>, JpaSpecificationExecutor<TaskEntity> {

  @EntityGraph(attributePaths = {"subtasks", "tags", "group"})
  List<TaskEntity> findAllByUserIdOrderByPositionAscCreatedAtAsc(String userId);

  @Query(
      "SELECT COUNT(t) > 0 FROM TaskEntity t WHERE t.user.id = :userId AND LOWER(TRIM(t.title)) = LOWER(TRIM(:title)) AND (:excludeId IS NULL OR t.id <> :excludeId)"
  )
  boolean existsDuplicateTitle(
      @Param("userId") String userId,
      @Param("title") String title,
      @Param("excludeId") String excludeId
  );

  long countByGroupId(String groupId);

  List<TaskEntity> findAllByGroupId(String groupId);

  @Query("SELECT t FROM TaskEntity t JOIN t.tags tg WHERE tg.id = :tagId")
  List<TaskEntity> findAllByTagId(@Param("tagId") String tagId);

  void deleteAllByUserId(String userId);
}
