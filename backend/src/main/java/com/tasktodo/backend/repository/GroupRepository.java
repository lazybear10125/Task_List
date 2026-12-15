package com.tasktodo.backend.repository;

import com.tasktodo.backend.entity.GroupEntity;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface GroupRepository extends JpaRepository<GroupEntity, String> {

  List<GroupEntity> findAllByUserIdOrderByPositionAscCreatedAtAsc(String userId);

  @Query(
      "SELECT COUNT(g) > 0 FROM GroupEntity g WHERE g.user.id = :userId AND LOWER(TRIM(g.title)) = LOWER(TRIM(:title)) AND (:excludeId IS NULL OR g.id <> :excludeId)"
  )
  boolean existsDuplicateTitle(
      @Param("userId") String userId,
      @Param("title") String title,
      @Param("excludeId") String excludeId
  );

  void deleteAllByUserId(String userId);
}
