package com.tasktodo.backend.repository;

import com.tasktodo.backend.entity.HabitLogEntity;
import com.tasktodo.backend.entity.HabitLogId;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface HabitLogRepository extends JpaRepository<HabitLogEntity, HabitLogId> {

  @Query(
      "SELECT l FROM HabitLogEntity l WHERE l.id.habitId = :habitId AND (:from IS NULL OR l.id.dateKey >= :from) AND (:to IS NULL OR l.id.dateKey <= :to) ORDER BY l.id.dateKey ASC"
  )
  List<HabitLogEntity> findByHabitIdAndDateRange(
      @Param("habitId") String habitId,
      @Param("from") String from,
      @Param("to") String to
  );
}
