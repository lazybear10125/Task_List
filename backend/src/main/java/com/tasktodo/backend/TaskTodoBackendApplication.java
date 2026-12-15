package com.tasktodo.backend;

import java.nio.file.Files;
import java.nio.file.Path;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

@SpringBootApplication
@ConfigurationPropertiesScan
public class TaskTodoBackendApplication {

  public static void main(String[] args) throws Exception {
    // Ensure default SQLite data directory exists when using ./data/task_todo.db
    Files.createDirectories(Path.of("data"));
    SpringApplication.run(TaskTodoBackendApplication.class, args);
  }
}
