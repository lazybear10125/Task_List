package com.tasktodo.backend;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

@SpringBootTest
@ActiveProfiles("test")
class TaskTodoBackendApplicationTests {

  @Test
  void contextAndFlywayAndHibernateValidateLoadCleanly() {}
}
