package com.tasktodo.backend.repository;

import com.tasktodo.backend.entity.TagEntity;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface TagRepository extends JpaRepository<TagEntity, String> {

  List<TagEntity> findAllByUserIdOrderByCreatedAtAsc(String userId);

  List<TagEntity> findAllByIdInAndUserId(Iterable<String> ids, String userId);

  @Query(
      "SELECT COUNT(t) > 0 FROM TagEntity t WHERE t.user.id = :userId AND LOWER(TRIM(t.name)) = LOWER(TRIM(:name)) AND (:excludeId IS NULL OR t.id <> :excludeId)"
  )
  boolean existsDuplicateName(
      @Param("userId") String userId,
      @Param("name") String name,
      @Param("excludeId") String excludeId
  );
}
