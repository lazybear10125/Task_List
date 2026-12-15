package com.tasktodo.backend.service;

import com.tasktodo.backend.dto.habit.CreateHabitRequest;
import com.tasktodo.backend.dto.habit.HabitDto;
import com.tasktodo.backend.dto.habit.HabitLogDto;
import com.tasktodo.backend.dto.habit.UpdateHabitRequest;
import com.tasktodo.backend.entity.HabitEntity;
import com.tasktodo.backend.entity.HabitLogEntity;
import com.tasktodo.backend.entity.HabitLogId;
import com.tasktodo.backend.entity.UserEntity;
import com.tasktodo.backend.exception.ConflictException;
import com.tasktodo.backend.exception.ValidationException;
import com.tasktodo.backend.mapper.HabitMapper;
import com.tasktodo.backend.repository.HabitLogRepository;
import com.tasktodo.backend.repository.HabitRepository;
import java.time.Clock;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.time.format.DateTimeParseException;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class HabitService {

  private static final List<Integer> ALL_WEEKDAYS = List.of(1, 2, 3, 4, 5, 6, 0);
  private static final String DEFAULT_COLOR = "#2563eb";

  private final HabitRepository habitRepository;
  private final HabitLogRepository habitLogRepository;
  private final ResourceGuard guard;
  private final HabitMapper habitMapper;
  private final Clock clock;

  public HabitService(
      HabitRepository habitRepository,
      HabitLogRepository habitLogRepository,
      ResourceGuard guard,
      HabitMapper habitMapper,
      Clock clock
  ) {
    this.habitRepository = habitRepository;
    this.habitLogRepository = habitLogRepository;
    this.guard = guard;
    this.habitMapper = habitMapper;
    this.clock = clock;
  }

  @Transactional(readOnly = true)
  public List<HabitDto> getAllHabits(String userId, String from, String to) {
    List<HabitEntity> habits = habitRepository.findAllByUserIdOrderByCreatedAtAsc(userId);
    if ((from == null || from.isBlank()) && (to == null || to.isBlank())) {
      return habits.stream().map(habitMapper::toDto).toList();
    }

    String normalizedFrom = normalizeOptionalDate(from, "from");
    String normalizedTo = normalizeOptionalDate(to, "to");
    return habits.stream()
        .map(habit -> {
          HabitDto dto = habitMapper.toDto(habit);
          List<String> filteredLogs = dto.completedDates().stream()
              .filter(d -> normalizedFrom == null || d.compareTo(normalizedFrom) >= 0)
              .filter(d -> normalizedTo == null || d.compareTo(normalizedTo) <= 0)
              .toList();
          return new HabitDto(
              dto.id(),
              dto.name(),
              dto.description(),
              dto.goal(),
              dto.frequency(),
              dto.daysOfWeek(),
              dto.color(),
              dto.createdAt(),
              filteredLogs,
              dto.version(),
              dto.updatedAt()
          );
        })
        .toList();
  }

  @Transactional
  public HabitDto createHabit(String userId, CreateHabitRequest request) {
    String trimmedName = request.name().trim();
    if (habitRepository.existsDuplicateName(userId, trimmedName, null)) {
      throw new ConflictException("DUPLICATE_HABIT", "Habit name already exists");
    }

    String frequency = "custom".equals(request.frequency()) ? "custom" : "daily";
    List<Integer> resolvedDays = validateAndResolveDays(frequency, request.daysOfWeek());

    UserEntity user = guard.requireUser(userId);
    HabitEntity entity = new HabitEntity();
    entity.setUser(user);
    entity.setName(trimmedName);
    entity.setDescription(trimOrEmpty(request.description(), 120));
    entity.setGoal(trimOrEmpty(request.goal(), 40));
    entity.setFrequency(frequency);
    entity.setDaysOfWeekJson(habitMapper.serializeDays(resolvedDays));
    entity.setColor(request.color() == null || request.color().isBlank() ? DEFAULT_COLOR : request.color());
    entity.setCreatedDate(LocalDate.now(clock).toString());

    return habitMapper.toDto(habitRepository.saveAndFlush(entity));
  }

  @Transactional
  public HabitDto updateHabit(String userId, String habitId, UpdateHabitRequest request) {
    HabitEntity entity = guard.requireOwned(
        habitRepository.findById(habitId),
        h -> h.getUser().getId(),
        userId,
        "Habit"
    );
    guard.verifyVersion(entity.getVersion(), request.version(), "Habit");

    String trimmedName = request.name().trim();
    if (habitRepository.existsDuplicateName(userId, trimmedName, habitId)) {
      throw new ConflictException("DUPLICATE_HABIT", "Habit name already exists");
    }

    String frequency = "custom".equals(request.frequency()) ? "custom" : "daily";
    List<Integer> resolvedDays = validateAndResolveDays(frequency, request.daysOfWeek());

    entity.setName(trimmedName);
    entity.setDescription(trimOrEmpty(request.description(), 120));
    entity.setGoal(trimOrEmpty(request.goal(), 40));
    entity.setFrequency(frequency);
    entity.setDaysOfWeekJson(habitMapper.serializeDays(resolvedDays));
    if (request.color() != null && !request.color().isBlank()) {
      entity.setColor(request.color());
    }

    return habitMapper.toDto(habitRepository.saveAndFlush(entity));
  }

  @Transactional
  public void deleteHabit(String userId, String habitId) {
    HabitEntity entity = guard.requireOwned(
        habitRepository.findById(habitId),
        h -> h.getUser().getId(),
        userId,
        "Habit"
    );
    habitRepository.delete(entity);
    habitRepository.flush();
  }

  @Transactional
  public HabitLogDto setHabitLog(
      String userId,
      String habitId,
      String dateKey,
      boolean completed
  ) {
    HabitEntity habit = guard.requireOwned(
        habitRepository.findById(habitId),
        h -> h.getUser().getId(),
        userId,
        "Habit"
    );

    LocalDate parsedDate = parseDateStrict(dateKey, "dateKey");
    LocalDate todayUtc = LocalDate.now(clock.withZone(ZoneOffset.UTC));
    // Allow 1-day client timezone buffer (+14h) vs strict future guard: reject clearly future dates
    LocalDate maxAllowed = todayUtc.plusDays(1);
    if (parsedDate.isAfter(maxAllowed)) {
      throw new ValidationException(
          "Cannot mark habit completion for a future date",
          Map.of("dateKey", "Future dates are not allowed")
      );
    }

    HabitLogId logId = new HabitLogId(habit.getId(), parsedDate.toString());
    if (completed) {
      if (!habitLogRepository.existsById(logId)) {
        HabitLogEntity log = new HabitLogEntity();
        log.setId(logId);
        log.setHabit(habit);
        log.setCompletedAt(clock.instant());
        habitLogRepository.saveAndFlush(log);
      }
    } else {
      if (habitLogRepository.existsById(logId)) {
        habitLogRepository.deleteById(logId);
        habitLogRepository.flush();
      }
    }

    return new HabitLogDto(habit.getId(), parsedDate.toString(), completed);
  }

  private List<Integer> validateAndResolveDays(String frequency, List<Integer> inputDays) {
    if (!"custom".equals(frequency)) {
      return ALL_WEEKDAYS;
    }
    if (inputDays == null || inputDays.isEmpty()) {
      throw new ValidationException(
          "Custom habit frequency requires at least one weekday",
          Map.of("daysOfWeek", "Select at least one weekday")
      );
    }
    List<Integer> valid = inputDays.stream()
        .filter(d -> d != null && d >= 0 && d <= 6)
        .distinct()
        .toList();
    if (valid.isEmpty()) {
      throw new ValidationException(
          "Weekdays must be numbers between 0 and 6",
          Map.of("daysOfWeek", "Invalid weekday values")
      );
    }
    return valid;
  }

  private LocalDate parseDateStrict(String value, String field) {
    if (value == null || value.isBlank()) {
      throw new ValidationException("Date is required", Map.of(field, "Required"));
    }
    try {
      return LocalDate.parse(value.trim());
    } catch (DateTimeParseException ex) {
      throw new ValidationException(
          "Invalid date format, expected YYYY-MM-DD",
          Map.of(field, "Must use YYYY-MM-DD")
      );
    }
  }

  private String normalizeOptionalDate(String value, String field) {
    if (value == null || value.isBlank()) {
      return null;
    }
    return parseDateStrict(value, field).toString();
  }

  private String trimOrEmpty(String value, int maxLen) {
    if (value == null) return "";
    String trimmed = value.trim();
    return trimmed.length() > maxLen ? trimmed.substring(0, maxLen) : trimmed;
  }
}
