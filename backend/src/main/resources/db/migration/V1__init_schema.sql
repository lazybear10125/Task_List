-- Task_Todo Phase 3 Initial Schema (11 Relational Tables)
-- Versioned Flyway Migration: V1__init_schema.sql

-- 1. users
CREATE TABLE users (
    id VARCHAR(36) PRIMARY KEY,
    email VARCHAR(255) NOT NULL,
    display_name VARCHAR(100) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    token_version BIGINT NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP NOT NULL
);

CREATE UNIQUE INDEX uq_users_email ON users (LOWER(TRIM(email)));

-- 2. groups
CREATE TABLE groups (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    title VARCHAR(20) NOT NULL,
    type VARCHAR(60) NOT NULL,
    position INTEGER NOT NULL DEFAULT 0,
    version BIGINT NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP NOT NULL,
    CONSTRAINT fk_groups_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE UNIQUE INDEX uq_groups_user_title ON groups (user_id, LOWER(TRIM(title)));
CREATE INDEX idx_groups_user_pos ON groups (user_id, position);

-- 3. tasks
CREATE TABLE tasks (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    group_id VARCHAR(36) NOT NULL,
    title VARCHAR(20) NOT NULL,
    description VARCHAR(50) NOT NULL,
    priority VARCHAR(10) NOT NULL DEFAULT 'none',
    start_date VARCHAR(10),
    due_date VARCHAR(10),
    pinned BOOLEAN NOT NULL DEFAULT FALSE,
    in_inbox BOOLEAN NOT NULL DEFAULT FALSE,
    is_important BOOLEAN NOT NULL DEFAULT FALSE,
    is_urgent BOOLEAN NOT NULL DEFAULT FALSE,
    completed BOOLEAN NOT NULL DEFAULT FALSE,
    completed_at TIMESTAMP,
    position INTEGER NOT NULL DEFAULT 0,
    version BIGINT NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP NOT NULL,
    CONSTRAINT fk_tasks_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT fk_tasks_group FOREIGN KEY (group_id) REFERENCES groups (id) ON DELETE CASCADE,
    CONSTRAINT chk_tasks_priority CHECK (priority IN ('none', 'low', 'medium', 'high')),
    CONSTRAINT chk_tasks_dates CHECK (due_date IS NULL OR start_date IS NULL OR due_date >= start_date)
);

CREATE UNIQUE INDEX uq_tasks_user_title ON tasks (user_id, LOWER(TRIM(title)));
CREATE INDEX idx_tasks_user_group ON tasks (user_id, group_id, position);
CREATE INDEX idx_tasks_user_due ON tasks (user_id, due_date);
CREATE INDEX idx_tasks_user_completed ON tasks (user_id, completed);

-- 4. subtasks
CREATE TABLE subtasks (
    id VARCHAR(36) PRIMARY KEY,
    task_id VARCHAR(36) NOT NULL,
    title VARCHAR(60) NOT NULL,
    completed BOOLEAN NOT NULL DEFAULT FALSE,
    position INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT fk_subtasks_task FOREIGN KEY (task_id) REFERENCES tasks (id) ON DELETE CASCADE
);

CREATE INDEX idx_subtasks_task_pos ON subtasks (task_id, position);

-- 5. tags
CREATE TABLE tags (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    name VARCHAR(20) NOT NULL,
    color VARCHAR(7) NOT NULL,
    version BIGINT NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP NOT NULL,
    CONSTRAINT fk_tags_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE UNIQUE INDEX uq_tags_user_name ON tags (user_id, LOWER(TRIM(name)));

-- 6. task_tags
CREATE TABLE task_tags (
    task_id VARCHAR(36) NOT NULL,
    tag_id VARCHAR(36) NOT NULL,
    PRIMARY KEY (task_id, tag_id),
    CONSTRAINT fk_task_tags_task FOREIGN KEY (task_id) REFERENCES tasks (id) ON DELETE CASCADE,
    CONSTRAINT fk_task_tags_tag FOREIGN KEY (tag_id) REFERENCES tags (id) ON DELETE CASCADE
);

CREATE INDEX idx_task_tags_tag ON task_tags (tag_id);

-- 7. custom_filters
CREATE TABLE custom_filters (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    name VARCHAR(30) NOT NULL,
    conditions_json TEXT NOT NULL,
    version BIGINT NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP NOT NULL,
    CONSTRAINT fk_custom_filters_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE UNIQUE INDEX uq_custom_filters_user_name ON custom_filters (user_id, LOWER(TRIM(name)));

-- 8. habits
CREATE TABLE habits (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    name VARCHAR(40) NOT NULL,
    description VARCHAR(120) NOT NULL DEFAULT '',
    goal VARCHAR(40) NOT NULL DEFAULT '',
    frequency VARCHAR(10) NOT NULL DEFAULT 'daily',
    days_of_week_json TEXT NOT NULL,
    color VARCHAR(7) NOT NULL,
    created_date VARCHAR(10) NOT NULL,
    version BIGINT NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP NOT NULL,
    CONSTRAINT fk_habits_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT chk_habits_frequency CHECK (frequency IN ('daily', 'custom'))
);

CREATE UNIQUE INDEX uq_habits_user_name ON habits (user_id, LOWER(TRIM(name)));

-- 9. habit_logs
CREATE TABLE habit_logs (
    habit_id VARCHAR(36) NOT NULL,
    date_key VARCHAR(10) NOT NULL,
    completed_at TIMESTAMP NOT NULL,
    PRIMARY KEY (habit_id, date_key),
    CONSTRAINT fk_habit_logs_habit FOREIGN KEY (habit_id) REFERENCES habits (id) ON DELETE CASCADE
);

CREATE INDEX idx_habit_logs_date ON habit_logs (date_key);

-- 10. pomodoro_sessions
CREATE TABLE pomodoro_sessions (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    task_id VARCHAR(36),
    task_title_snapshot VARCHAR(100) NOT NULL DEFAULT '',
    mode VARCHAR(20) NOT NULL,
    duration_minutes INTEGER NOT NULL,
    duration_seconds INTEGER NOT NULL,
    date_key VARCHAR(10) NOT NULL,
    completed_at TIMESTAMP NOT NULL,
    CONSTRAINT fk_pomo_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT fk_pomo_task FOREIGN KEY (task_id) REFERENCES tasks (id) ON DELETE SET NULL,
    CONSTRAINT chk_pomo_mode CHECK (mode IN ('focus', 'shortBreak', 'longBreak')),
    CONSTRAINT chk_pomo_minutes CHECK (duration_minutes > 0),
    CONSTRAINT chk_pomo_seconds CHECK (duration_seconds > 0)
);

CREATE INDEX idx_pomo_user_date ON pomodoro_sessions (user_id, date_key, completed_at);
CREATE INDEX idx_pomo_task ON pomodoro_sessions (task_id);

-- 11. user_settings
CREATE TABLE user_settings (
    user_id VARCHAR(36) PRIMARY KEY,
    app_name VARCHAR(30) NOT NULL DEFAULT 'Task_Todo',
    language VARCHAR(5) NOT NULL DEFAULT 'en',
    date_format VARCHAR(30) NOT NULL DEFAULT 'MMM D, YYYY',
    week_starts_on INTEGER NOT NULL DEFAULT 1,
    confirm_before_delete BOOLEAN NOT NULL DEFAULT FALSE,
    theme_mode VARCHAR(10) NOT NULL DEFAULT 'light',
    accent_color VARCHAR(7) NOT NULL DEFAULT '#2563eb',
    default_priority VARCHAR(10) NOT NULL DEFAULT 'none',
    show_completed_tasks BOOLEAN NOT NULL DEFAULT TRUE,
    shortcuts_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    pomo_focus_min INTEGER NOT NULL DEFAULT 25,
    pomo_short_min INTEGER NOT NULL DEFAULT 5,
    pomo_long_min INTEGER NOT NULL DEFAULT 15,
    pomo_long_interval INTEGER NOT NULL DEFAULT 4,
    pomo_auto_switch BOOLEAN NOT NULL DEFAULT FALSE,
    pomo_sound_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    version BIGINT NOT NULL DEFAULT 0,
    updated_at TIMESTAMP NOT NULL,
    CONSTRAINT fk_settings_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
);
