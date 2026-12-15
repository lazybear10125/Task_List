package com.tasktodo.backend.entity;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import jakarta.persistence.Version;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "habits")
public class HabitEntity {

  @Id
  @Column(name = "id", length = 36, nullable = false)
  private String id;

  @ManyToOne(fetch = FetchType.LAZY, optional = false)
  @JoinColumn(name = "user_id", nullable = false)
  private UserEntity user;

  @Column(name = "name", length = 40, nullable = false)
  private String name;

  @Column(name = "description", length = 120, nullable = false)
  private String description = "";

  @Column(name = "goal", length = 40, nullable = false)
  private String goal = "";

  @Column(name = "frequency", length = 10, nullable = false)
  private String frequency = "daily";

  @Column(name = "days_of_week_json", columnDefinition = "TEXT", nullable = false)
  private String daysOfWeekJson = "[1,2,3,4,5,6,0]";

  @Column(name = "color", length = 7, nullable = false)
  private String color;

  @Column(name = "created_date", length = 10, nullable = false)
  private String createdDate;

  @Version
  @Column(name = "version", nullable = false)
  private Long version;

  @Column(name = "created_at", nullable = false)
  private Instant createdAt;

  @Column(name = "updated_at", nullable = false)
  private Instant updatedAt;

  @OneToMany(
      mappedBy = "habit",
      cascade = CascadeType.ALL,
      orphanRemoval = true,
      fetch = FetchType.LAZY
  )
  @OrderBy("id.dateKey ASC")
  private List<HabitLogEntity> logs = new ArrayList<>();

  @PrePersist
  void onCreate() {
    if (this.id == null) {
      this.id = UUID.randomUUID().toString();
    }
    Instant now = Instant.now();
    if (this.createdAt == null) {
      this.createdAt = now;
    }
    this.updatedAt = now;
    if (this.description == null) {
      this.description = "";
    }
    if (this.goal == null) {
      this.goal = "";
    }
    if (this.frequency == null) {
      this.frequency = "daily";
    }
    if (this.daysOfWeekJson == null) {
      this.daysOfWeekJson = "[1,2,3,4,5,6,0]";
    }
  }

  @PreUpdate
  void onUpdate() {
    this.updatedAt = Instant.now();
  }

  public String getId() {
    return id;
  }

  public void setId(String id) {
    this.id = id;
  }

  public UserEntity getUser() {
    return user;
  }

  public void setUser(UserEntity user) {
    this.user = user;
  }

  public String getName() {
    return name;
  }

  public void setName(String name) {
    this.name = name;
  }

  public String getDescription() {
    return description;
  }

  public void setDescription(String description) {
    this.description = description;
  }

  public String getGoal() {
    return goal;
  }

  public void setGoal(String goal) {
    this.goal = goal;
  }

  public String getFrequency() {
    return frequency;
  }

  public void setFrequency(String frequency) {
    this.frequency = frequency;
  }

  public String getDaysOfWeekJson() {
    return daysOfWeekJson;
  }

  public void setDaysOfWeekJson(String daysOfWeekJson) {
    this.daysOfWeekJson = daysOfWeekJson;
  }

  public String getColor() {
    return color;
  }

  public void setColor(String color) {
    this.color = color;
  }

  public String getCreatedDate() {
    return createdDate;
  }

  public void setCreatedDate(String createdDate) {
    this.createdDate = createdDate;
  }

  public Long getVersion() {
    return version;
  }

  public void setVersion(Long version) {
    this.version = version;
  }

  public Instant getCreatedAt() {
    return createdAt;
  }

  public void setCreatedAt(Instant createdAt) {
    this.createdAt = createdAt;
  }

  public Instant getUpdatedAt() {
    return updatedAt;
  }

  public void setUpdatedAt(Instant updatedAt) {
    this.updatedAt = updatedAt;
  }

  public List<HabitLogEntity> getLogs() {
    return logs;
  }

  public void setLogs(List<HabitLogEntity> logs) {
    this.logs = logs;
  }
}
