package com.tasktodo.backend.repository;

import com.tasktodo.backend.entity.PomodoroSessionEntity;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface PomodoroSessionRepository extends JpaRepository<PomodoroSessionEntity, String> {

  List<PomodoroSessionEntity> findAllByUserIdOrderByCompletedAtDesc(String userId);

  @Modifying
  @Query("UPDATE PomodoroSessionEntity s SET s.task = null WHERE s.task.id = :taskId")
  int detachTaskReference(@Param("taskId") String taskId);

  @Query(
      "SELECT s FROM PomodoroSessionEntity s WHERE s.user.id = :userId AND (:from IS NULL OR s.dateKey >= :from) AND (:to IS NULL OR s.dateKey <= :to) ORDER BY s.completedAt DESC"
  )
  Page<PomodoroSessionEntity> findByUserIdAndDateRange(
      @Param("userId") String userId,
      @Param("from") String from,
      @Param("to") String to,
      Pageable pageable
  );
}
