package com.tasktodo.backend.repository;

import com.tasktodo.backend.entity.CustomFilterEntity;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface CustomFilterRepository extends JpaRepository<CustomFilterEntity, String> {

  List<CustomFilterEntity> findAllByUserIdOrderByCreatedAtAsc(String userId);

  @Query(
      "SELECT COUNT(f) > 0 FROM CustomFilterEntity f WHERE f.user.id = :userId AND LOWER(TRIM(f.name)) = LOWER(TRIM(:name)) AND (:excludeId IS NULL OR f.id <> :excludeId)"
  )
  boolean existsDuplicateName(
      @Param("userId") String userId,
      @Param("name") String name,
      @Param("excludeId") String excludeId
  );
}
