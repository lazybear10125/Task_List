package com.tasktodo.backend.api;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.hasItem;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.is;
import static org.hamcrest.Matchers.nullValue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class TaskTodoApiIntegrationTest {

  @Autowired private MockMvc mockMvc;
  @Autowired private ObjectMapper objectMapper;

  @Test
  void fullApiLifecycleAuthIsolationConflictsValidationAndSwagger() throws Exception {
    // 1. Unauthenticated requests rejected with 401
    mockMvc.perform(get("/api/v1/groups"))
        .andExpect(status().isUnauthorized())
        .andExpect(jsonPath("$.success", is(false)))
        .andExpect(jsonPath("$.error.code", is("UNAUTHORIZED")));

    // 2. OpenAPI / Swagger spec exposed
    mockMvc.perform(get("/v3/api-docs"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.paths['/api/v1/tasks']").exists());

    // 3. Register User A & User B
    String suffix = UUID.randomUUID().toString().substring(0, 8);
    String emailA = "alice-" + suffix + "@example.com";
    String emailB = "bob-" + suffix + "@example.com";

    JsonNode authA = registerUser(emailA, "Alice", "SecretPass123!");
    String tokenA = authA.get("accessToken").asText();
    String refreshA = authA.get("refreshToken").asText();

    // Duplicate registration -> 409 Conflict
    mockMvc.perform(
            post("/api/v1/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(json(Map.of(
                    "email", emailA,
                    "displayName", "Alice 2",
                    "password", "SecretPass123!"
                )))
        )
        .andExpect(status().isConflict())
        .andExpect(jsonPath("$.error.code", is("EMAIL_EXISTS")));

    // Invalid registration -> 422 Validation Error
    mockMvc.perform(
            post("/api/v1/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(json(Map.of("email", "not-an-email", "displayName", "", "password", "12")))
        )
        .andExpect(status().isUnprocessableEntity())
        .andExpect(jsonPath("$.error.code", is("VALIDATION_ERROR")));

    // Access token cannot be used on refresh endpoint
    mockMvc.perform(
            post("/api/v1/auth/refresh")
                .contentType(MediaType.APPLICATION_JSON)
                .content(json(Map.of("refreshToken", tokenA)))
        )
        .andExpect(status().isUnauthorized());

    // Refresh token exchanges cleanly
    MvcResult refreshRes = mockMvc.perform(
            post("/api/v1/auth/refresh")
                .contentType(MediaType.APPLICATION_JSON)
                .content(json(Map.of("refreshToken", refreshA)))
        )
        .andExpect(status().isOk())
        .andReturn();
    tokenA = readData(refreshRes).get("accessToken").asText();

    // 4. Groups CRUD + Version Conflict (409) + Non-empty Delete Guard (409)
    MvcResult g1Res = mockMvc.perform(
            post("/api/v1/groups")
                .header("Authorization", "Bearer " + tokenA)
                .contentType(MediaType.APPLICATION_JSON)
                .content(json(Map.of("title", "Sprint")))
        )
        .andExpect(status().isCreated())
        .andExpect(jsonPath("$.data.version", is(0)))
        .andReturn();
    String g1Id = readData(g1Res).get("id").asText();

    MvcResult g2Res = mockMvc.perform(
            post("/api/v1/groups")
                .header("Authorization", "Bearer " + tokenA)
                .contentType(MediaType.APPLICATION_JSON)
                .content(json(Map.of("title", "Done")))
        )
        .andExpect(status().isCreated())
        .andReturn();
    String g2Id = readData(g2Res).get("id").asText();

    // Rename group -> version becomes 1
    mockMvc.perform(
            patch("/api/v1/groups/" + g1Id)
                .header("Authorization", "Bearer " + tokenA)
                .contentType(MediaType.APPLICATION_JSON)
                .content(json(Map.of("title", "Sprint Board", "version", 0)))
        )
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.title", is("Sprint Board")))
        .andExpect(jsonPath("$.data.version", is(1)));

    // Stale version update -> 409 Conflict
    mockMvc.perform(
            patch("/api/v1/groups/" + g1Id)
                .header("Authorization", "Bearer " + tokenA)
                .contentType(MediaType.APPLICATION_JSON)
                .content(json(Map.of("title", "Stale Update", "version", 0)))
        )
        .andExpect(status().isConflict())
        .andExpect(jsonPath("$.error.code", is("VERSION_CONFLICT")));

    // 5. Tags + Custom Filter + Tasks + Subtasks + Pomodoro
    MvcResult tagRes = mockMvc.perform(
            post("/api/v1/tags")
                .header("Authorization", "Bearer " + tokenA)
                .contentType(MediaType.APPLICATION_JSON)
                .content(json(Map.of("name", "Urgent", "color", "#dc2626")))
        )
        .andExpect(status().isCreated())
        .andReturn();
    String tagId = readData(tagRes).get("id").asText();

    MvcResult filterRes = mockMvc.perform(
            post("/api/v1/filters")
                .header("Authorization", "Bearer " + tokenA)
                .contentType(MediaType.APPLICATION_JSON)
                .content(json(Map.of(
                    "name", "Urgent Filter",
                    "conditions", Map.of(
                        "keyword", "",
                        "priorities", List.of("high"),
                        "groupIds", List.of(g1Id),
                        "tagIds", List.of(tagId),
                        "completion", "active",
                        "dueFilter", "all",
                        "pinnedOnly", false
                    )
                )))
        )
        .andExpect(status().isCreated())
        .andReturn();
    String filterId = readData(filterRes).get("id").asText();

    MvcResult taskRes = mockMvc.perform(
            post("/api/v1/tasks")
                .header("Authorization", "Bearer " + tokenA)
                .contentType(MediaType.APPLICATION_JSON)
                .content(json(Map.of(
                    "groupId", g1Id,
                    "title", "Ship Backend",
                    "description", "Flyway & REST",
                    "priority", "high",
                    "startDate", "2026-12-15",
                    "dueDate", "2026-12-16",
                    "tagIds", List.of(tagId),
                    "subtasks", List.of(Map.of("title", "Write tests", "completed", false)),
                    "pinned", true,
                    "inInbox", true
                )))
        )
        .andExpect(status().isCreated())
        .andExpect(jsonPath("$.data.subtasks", hasSize(1)))
        .andReturn();
    JsonNode taskData = readData(taskRes);
    String taskId = taskData.get("id").asText();
    String subtaskId = taskData.get("subtasks").get(0).get("id").asText();

    // Pagination & Filtering on /tasks
    mockMvc.perform(
            get("/api/v1/tasks")
                .header("Authorization", "Bearer " + tokenA)
                .param("priority", "high")
                .param("tagId", tagId)
                .param("q", "Ship")
                .param("page", "0")
                .param("size", "10")
        )
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.items", hasSize(1)))
        .andExpect(jsonPath("$.data.items[0].id", is(taskId)));

    // Toggle subtask
    mockMvc.perform(
            patch("/api/v1/tasks/" + taskId + "/subtasks/" + subtaskId)
                .header("Authorization", "Bearer " + tokenA)
                .contentType(MediaType.APPLICATION_JSON)
                .content(json(Map.of("completed", true)))
        )
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.completed", is(true)));

    // Non-empty group delete rejected with 409
    mockMvc.perform(
            delete("/api/v1/groups/" + g1Id)
                .header("Authorization", "Bearer " + tokenA)
        )
        .andExpect(status().isConflict())
        .andExpect(jsonPath("$.error.code", is("GROUP_NOT_EMPTY")));

    // Delete non-empty group with targetGroupId safely moves task into g2Id
    mockMvc.perform(
            delete("/api/v1/groups/" + g1Id)
                .param("targetGroupId", g2Id)
                .header("Authorization", "Bearer " + tokenA)
        )
        .andExpect(status().isNoContent());

    mockMvc.perform(
            get("/api/v1/tasks/" + taskId)
                .header("Authorization", "Bearer " + tokenA)
        )
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.groupId", is(g2Id)));

    // Delete tag preserves task and cleans custom filter tagIds
    mockMvc.perform(
            delete("/api/v1/tags/" + tagId)
                .header("Authorization", "Bearer " + tokenA)
        )
        .andExpect(status().isNoContent());

    mockMvc.perform(
            get("/api/v1/filters")
                .header("Authorization", "Bearer " + tokenA)
        )
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data[?(@.id=='" + filterId + "')].conditions.tagIds", hasItem(hasSize(0))));

    // Record Pomodoro session linked to task, then delete task -> session retains snapshot
    mockMvc.perform(
            post("/api/v1/pomodoro/sessions")
                .header("Authorization", "Bearer " + tokenA)
                .contentType(MediaType.APPLICATION_JSON)
                .content(json(Map.of(
                    "mode", "focus",
                    "durationMinutes", 25,
                    "durationSeconds", 1500,
                    "taskId", taskId,
                    "dateKey", "2026-12-15"
                )))
        )
        .andExpect(status().isCreated())
        .andExpect(jsonPath("$.data.taskTitle", is("Ship Backend")));

    // 6. Cross-User Isolation (User B gets 403 Forbidden accessing User A resources)
    JsonNode authB = registerUser(emailB, "Bob", "BobPass123!");
    String tokenB = authB.get("accessToken").asText();

    mockMvc.perform(
            get("/api/v1/tasks/" + taskId)
                .header("Authorization", "Bearer " + tokenB)
        )
        .andExpect(status().isForbidden())
        .andExpect(jsonPath("$.error.code", is("FORBIDDEN")));

    mockMvc.perform(
            patch("/api/v1/groups/" + g2Id)
                .header("Authorization", "Bearer " + tokenB)
                .contentType(MediaType.APPLICATION_JSON)
                .content(json(Map.of("title", "Hijack")))
        )
        .andExpect(status().isForbidden());

    // Delete task as User A -> Pomodoro snapshot preserved with taskId null
    mockMvc.perform(
            delete("/api/v1/tasks/" + taskId)
                .header("Authorization", "Bearer " + tokenA)
        )
        .andExpect(status().isNoContent());

    mockMvc.perform(
            get("/api/v1/pomodoro/sessions")
                .header("Authorization", "Bearer " + tokenA)
        )
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.items[0].taskId", is(nullValue())))
        .andExpect(jsonPath("$.data.items[0].taskTitle", is("Ship Backend")));

    // 7. Habits idempotent toggle + Settings + Bootstrap
    MvcResult habitRes = mockMvc.perform(
            post("/api/v1/habits")
                .header("Authorization", "Bearer " + tokenA)
                .contentType(MediaType.APPLICATION_JSON)
                .content(json(Map.of(
                    "name", "Read",
                    "goal", "20m",
                    "frequency", "daily",
                    "color", "#059669"
                )))
        )
        .andExpect(status().isCreated())
        .andReturn();
    String habitId = readData(habitRes).get("id").asText();

    mockMvc.perform(
            put("/api/v1/habits/" + habitId + "/logs/2026-12-15")
                .header("Authorization", "Bearer " + tokenA)
                .contentType(MediaType.APPLICATION_JSON)
                .content(json(Map.of("completed", true)))
        )
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.completed", is(true)));

    // Repeat PUT is idempotent without duplicate error
    mockMvc.perform(
            put("/api/v1/habits/" + habitId + "/logs/2026-12-15")
                .header("Authorization", "Bearer " + tokenA)
                .contentType(MediaType.APPLICATION_JSON)
                .content(json(Map.of("completed", true)))
        )
        .andExpect(status().isOk());

    mockMvc.perform(
            patch("/api/v1/settings")
                .header("Authorization", "Bearer " + tokenA)
                .contentType(MediaType.APPLICATION_JSON)
                .content(json(Map.of("language", "vi", "themeMode", "dark", "version", 0)))
        )
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.language", is("vi")))
        .andExpect(jsonPath("$.data.themeMode", is("dark")));

    mockMvc.perform(
            get("/api/v1/workspace/bootstrap")
                .header("Authorization", "Bearer " + tokenA)
        )
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.settings.language", is("vi")))
        .andExpect(jsonPath("$.data.habits[0].completedDates[0]", is("2026-12-15")));

    // 8. Logout revokes BOTH access & refresh tokens immediately
    mockMvc.perform(
            post("/api/v1/auth/logout")
                .header("Authorization", "Bearer " + tokenA)
        )
        .andExpect(status().isNoContent());

    mockMvc.perform(
            get("/api/v1/auth/me")
                .header("Authorization", "Bearer " + tokenA)
        )
        .andExpect(status().isUnauthorized())
        .andExpect(jsonPath("$.error.code", is("UNAUTHORIZED")));

    mockMvc.perform(
            post("/api/v1/auth/refresh")
                .contentType(MediaType.APPLICATION_JSON)
                .content(json(Map.of("refreshToken", refreshA)))
        )
        .andExpect(status().isUnauthorized())
        .andExpect(jsonPath("$.error.message", containsString("revoked")));
  }

  private JsonNode registerUser(String email, String displayName, String password) throws Exception {
    MvcResult res = mockMvc.perform(
            post("/api/v1/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(json(Map.of(
                    "email", email,
                    "displayName", displayName,
                    "password", password
                )))
        )
        .andExpect(status().isCreated())
        .andReturn();
    return readData(res);
  }

  private String json(Object value) throws Exception {
    return objectMapper.writeValueAsString(value);
  }

  private JsonNode readData(MvcResult result) throws Exception {
    JsonNode root = objectMapper.readTree(result.getResponse().getContentAsString());
    return root.get("data");
  }
}
