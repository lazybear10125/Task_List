package com.tasktodo.backend.entity;

import jakarta.persistence.Column;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.MapsId;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import java.time.Instant;

@Entity
@Table(name = "habit_logs")
public class HabitLogEntity {

  @EmbeddedId
  private HabitLogId id;

  @MapsId("habitId")
  @ManyToOne(fetch = FetchType.LAZY, optional = false)
  @JoinColumn(name = "habit_id", nullable = false)
  private HabitEntity habit;

  @Column(name = "completed_at", nullable = false)
  private Instant completedAt;

  @PrePersist
  void onCreate() {
    if (this.completedAt == null) {
      this.completedAt = Instant.now();
    }
  }

  public HabitLogId getId() {
    return id;
  }

  public void setId(HabitLogId id) {
    this.id = id;
  }

  public HabitEntity getHabit() {
    return habit;
  }

  public void setHabit(HabitEntity habit) {
    this.habit = habit;
  }

  public Instant getCompletedAt() {
    return completedAt;
  }

  public void setCompletedAt(Instant completedAt) {
    this.completedAt = completedAt;
  }
}
