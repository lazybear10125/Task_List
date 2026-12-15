package com.tasktodo.backend.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.MapsId;
import jakarta.persistence.OneToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import jakarta.persistence.Version;
import java.time.Instant;

@Entity
@Table(name = "user_settings")
public class UserSettingsEntity {

  @Id
  @Column(name = "user_id", length = 36, nullable = false)
  private String userId;

  @MapsId
  @OneToOne(fetch = FetchType.LAZY, optional = false)
  @JoinColumn(name = "user_id", nullable = false)
  private UserEntity user;

  @Column(name = "app_name", length = 30, nullable = false)
  private String appName = "Task_Todo";

  @Column(name = "language", length = 5, nullable = false)
  private String language = "en";

  @Column(name = "date_format", length = 30, nullable = false)
  private String dateFormat = "MMM D, YYYY";

  @Column(name = "week_starts_on", nullable = false)
  private Integer weekStartsOn = 1;

  @Column(name = "confirm_before_delete", nullable = false)
  private boolean confirmBeforeDelete = false;

  @Column(name = "theme_mode", length = 10, nullable = false)
  private String themeMode = "light";

  @Column(name = "accent_color", length = 7, nullable = false)
  private String accentColor = "#2563eb";

  @Column(name = "default_priority", length = 10, nullable = false)
  private String defaultPriority = "none";

  @Column(name = "show_completed_tasks", nullable = false)
  private boolean showCompletedTasks = true;

  @Column(name = "shortcuts_enabled", nullable = false)
  private boolean shortcutsEnabled = true;

  @Column(name = "pomo_focus_min", nullable = false)
  private Integer pomoFocusMin = 25;

  @Column(name = "pomo_short_min", nullable = false)
  private Integer pomoShortMin = 5;

  @Column(name = "pomo_long_min", nullable = false)
  private Integer pomoLongMin = 15;

  @Column(name = "pomo_long_interval", nullable = false)
  private Integer pomoLongInterval = 4;

  @Column(name = "pomo_auto_switch", nullable = false)
  private boolean pomoAutoSwitch = false;

  @Column(name = "pomo_sound_enabled", nullable = false)
  private boolean pomoSoundEnabled = true;

  @Version
  @Column(name = "version", nullable = false)
  private Long version;

  @Column(name = "updated_at", nullable = false)
  private Instant updatedAt;

  @PrePersist
  @PreUpdate
  void touch() {
    this.updatedAt = Instant.now();
  }

  public static UserSettingsEntity createDefault(UserEntity user) {
    UserSettingsEntity s = new UserSettingsEntity();
    s.setUser(user);
    s.setAppName("Task_Todo");
    s.setLanguage("en");
    s.setDateFormat("MMM D, YYYY");
    s.setWeekStartsOn(1);
    s.setConfirmBeforeDelete(false);
    s.setThemeMode("light");
    s.setAccentColor("#2563eb");
    s.setDefaultPriority("none");
    s.setShowCompletedTasks(true);
    s.setShortcutsEnabled(true);
    s.setPomoFocusMin(25);
    s.setPomoShortMin(5);
    s.setPomoLongMin(15);
    s.setPomoLongInterval(4);
    s.setPomoAutoSwitch(false);
    s.setPomoSoundEnabled(true);
    s.setUpdatedAt(Instant.now());
    return s;
  }

  public String getUserId() {
    return userId;
  }

  public void setUserId(String userId) {
    this.userId = userId;
  }

  public UserEntity getUser() {
    return user;
  }

  public void setUser(UserEntity user) {
    this.user = user;
  }

  public String getAppName() {
    return appName;
  }

  public void setAppName(String appName) {
    this.appName = appName;
  }

  public String getLanguage() {
    return language;
  }

  public void setLanguage(String language) {
    this.language = language;
  }

  public String getDateFormat() {
    return dateFormat;
  }

  public void setDateFormat(String dateFormat) {
    this.dateFormat = dateFormat;
  }

  public Integer getWeekStartsOn() {
    return weekStartsOn;
  }

  public void setWeekStartsOn(Integer weekStartsOn) {
    this.weekStartsOn = weekStartsOn;
  }

  public boolean isConfirmBeforeDelete() {
    return confirmBeforeDelete;
  }

  public void setConfirmBeforeDelete(boolean confirmBeforeDelete) {
    this.confirmBeforeDelete = confirmBeforeDelete;
  }

  public String getThemeMode() {
    return themeMode;
  }

  public void setThemeMode(String themeMode) {
    this.themeMode = themeMode;
  }

  public String getAccentColor() {
    return accentColor;
  }

  public void setAccentColor(String accentColor) {
    this.accentColor = accentColor;
  }

  public String getDefaultPriority() {
    return defaultPriority;
  }

  public void setDefaultPriority(String defaultPriority) {
    this.defaultPriority = defaultPriority;
  }

  public boolean isShowCompletedTasks() {
    return showCompletedTasks;
  }

  public void setShowCompletedTasks(boolean showCompletedTasks) {
    this.showCompletedTasks = showCompletedTasks;
  }

  public boolean isShortcutsEnabled() {
    return shortcutsEnabled;
  }

  public void setShortcutsEnabled(boolean shortcutsEnabled) {
    this.shortcutsEnabled = shortcutsEnabled;
  }

  public Integer getPomoFocusMin() {
    return pomoFocusMin;
  }

  public void setPomoFocusMin(Integer pomoFocusMin) {
    this.pomoFocusMin = pomoFocusMin;
  }

  public Integer getPomoShortMin() {
    return pomoShortMin;
  }

  public void setPomoShortMin(Integer pomoShortMin) {
    this.pomoShortMin = pomoShortMin;
  }

  public Integer getPomoLongMin() {
    return pomoLongMin;
  }

  public void setPomoLongMin(Integer pomoLongMin) {
    this.pomoLongMin = pomoLongMin;
  }

  public Integer getPomoLongInterval() {
    return pomoLongInterval;
  }

  public void setPomoLongInterval(Integer pomoLongInterval) {
    this.pomoLongInterval = pomoLongInterval;
  }

  public boolean isPomoAutoSwitch() {
    return pomoAutoSwitch;
  }

  public void setPomoAutoSwitch(boolean pomoAutoSwitch) {
    this.pomoAutoSwitch = pomoAutoSwitch;
  }

  public boolean isPomoSoundEnabled() {
    return pomoSoundEnabled;
  }

  public void setPomoSoundEnabled(boolean pomoSoundEnabled) {
    this.pomoSoundEnabled = pomoSoundEnabled;
  }

  public Long getVersion() {
    return version;
  }

  public void setVersion(Long version) {
    this.version = version;
  }

  public Instant getUpdatedAt() {
    return updatedAt;
  }

  public void setUpdatedAt(Instant updatedAt) {
    this.updatedAt = updatedAt;
  }
}
