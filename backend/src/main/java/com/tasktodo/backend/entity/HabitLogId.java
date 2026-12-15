package com.tasktodo.backend.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import java.io.Serializable;
import java.util.Objects;

@Embeddable
public class HabitLogId implements Serializable {

  @Column(name = "habit_id", length = 36, nullable = false)
  private String habitId;

  @Column(name = "date_key", length = 10, nullable = false)
  private String dateKey;

  public HabitLogId() {}

  public HabitLogId(String habitId, String dateKey) {
    this.habitId = habitId;
    this.dateKey = dateKey;
  }

  public String getHabitId() {
    return habitId;
  }

  public void setHabitId(String habitId) {
    this.habitId = habitId;
  }

  public String getDateKey() {
    return dateKey;
  }

  public void setDateKey(String dateKey) {
    this.dateKey = dateKey;
  }

  @Override
  public boolean equals(Object o) {
    if (this == o) return true;
    if (!(o instanceof HabitLogId that)) return false;
    return Objects.equals(habitId, that.habitId) && Objects.equals(dateKey, that.dateKey);
  }

  @Override
  public int hashCode() {
    return Objects.hash(habitId, dateKey);
  }
}
