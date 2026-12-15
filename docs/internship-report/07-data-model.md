# 07. PHÂN TÍCH MÔ HÌNH DỮ LIỆU THỰC TẾ

> **Lưu ý phương pháp luận:** Dự án `Todo_List` hiện **không sử dụng cơ sở dữ liệu quan hệ (SQL)** hay bất kỳ hệ quản trị CSDL nào. Toàn bộ đối tượng dữ liệu là các **cấu trúc JavaScript Object/Array lưu trong RAM** thông qua `MemoryRepository` (`src/repositories/memory/MemoryRepository.js`). Tài liệu này mô tả chính xác cấu trúc thực tế trong mã nguồn, bao gồm cả sự khác biệt giữa dữ liệu khởi tạo (`defaultGroups`), dữ liệu chuẩn hóa (`normalizeTaskRecord`) và góc nhìn mở rộng (`normalizeTaskView`).

---

## 7.1. Tổng hợp các thực thể dữ liệu trong hệ thống

Hệ thống quản lý **7 đối tượng dữ liệu chính** và **1 đối tượng con nhúng (`Subtask`)**:
1. `Group` (Nhóm công việc — chứa lồng mảng `tasks`)
2. `Task` (Công việc)
3. `Subtask` (Việc con — nhúng trong `Task.subtasks`)
4. `Tag` (Thẻ phân loại)
5. `CustomFilter` (Bộ lọc tùy chỉnh — chứa lồng `FilterConditions`)
6. `Habit` (Thói quen)
7. `PomodoroState` & `PomodoroSession` (Cấu hình & phiên tập trung Pomodoro)
8. `Settings` (Cài đặt người dùng)

---

## 7.2. Mô tả chi tiết từng đối tượng dữ liệu

### 7.2.1. Đối tượng `Group` (Nhóm công việc)
Nguồn xác minh: `src/constants/default-groups.js`, `MemoryRepository.js` (dòng 179–212).

| Thuộc tính | Kiểu dữ liệu | Bắt buộc | Giá trị mặc định | Ý nghĩa & Quy tắc nghiệp vụ |
| :--- | :--- | :---: | :--- | :--- |
| `id` | `number \| string` | Có | `createUniqueNumericId()` (seed: `1..6`) | Định danh duy nhất của nhóm. Seed mặc định dùng số `1..6`; tạo mới dùng `Date.now()` chống trùng. |
| `type` | `string` | Có | `trimmedTitle.toLowerCase().replace(/\s+/g, "-")` | Slug loại nhóm. Lưu ý: nếu `type === "complete"` thì ảnh hưởng hàm fallback `isTaskCompleted`; nếu `type === "inbox"` thì ảnh hưởng `normalizeTaskView.inInbox`. |
| `title` | `string` | Có | — | Tên hiển thị của nhóm. Validate: `1..20` ký tự sau `trim()`, duy nhất (không phân biệt hoa/thường). |
| `tasks` | `Task[]` | Có | `[]` | Mảng các đối tượng `Task` thuộc về nhóm này (quan hệ **Composition** trong bộ nhớ: xóa `Group` sẽ xóa toàn bộ `tasks` bên trong). |

---

### 7.2.2. Đối tượng `Task` (Công việc)
Nguồn xác minh: `src/schema/task-schema.js`, `MemoryRepository.js` (`normalizeTaskRecord`, dòng 96–131), `src/utils/task-selectors.js` (`normalizeTaskView`, dòng 69–89).

> **Điểm cần chú ý trong mã nguồn:** Các task mẫu trong `defaultGroups` ban đầu chỉ có `{ id, title, description, status }`, chưa có `priority`, `startDate`, `dueDate`, `tagIds`, `subtasks`, `pinned`, `completed`, `completedAt`, `inInbox`, `isImportant`, `isUrgent`. Khi tạo mới hoặc sửa qua `normalizeTaskRecord` (ở Repo) hoặc đọc qua `normalizeTaskView` (ở Selectors), các trường thiếu được chuẩn hóa theo giá trị mặc định.

| Thuộc tính | Kiểu dữ liệu | Bắt buộc | Giá trị mặc định | Ý nghĩa & Quy tắc nghiệp vụ |
| :--- | :--- | :---: | :--- | :--- |
| `id` | `number \| string` | Có | `createUniqueNumericId()` (seed: `1..18`) | Định danh duy nhất của công việc. |
| `title` | `string` | Có | — | Tiêu đề công việc. Validate: `1..20` ký tự sau `trim()`, không trùng với bất kỳ task nào khác trong toàn hệ thống. |
| `description` | `string` | Có (ở form) | `""` | Mô tả công việc. Validate ở `TaskForm`: `1..50` ký tự sau `trim()`. |
| `status` | `number \| string` | Có | `targetGroup.id` | **Khóa liên kết logic trỏ về `Group.id`**. Khi chuyển nhóm, `task.status` đổi thành `targetGroup.id` và đối tượng task được di chuyển sang mảng `targetGroup.tasks`. |
| `priority` | `"none" \| "low" \| "medium" \| "high"` | Không | `"none"` (hoặc `settings.defaultPriority` khi mở form) | Mức độ ưu tiên (`TASK_PRIORITIES`). |
| `startDate` | `string` | Không | `""` | Ngày bắt đầu định dạng `YYYY-MM-DD` theo giờ địa phương (`toLocalDateKey`). |
| `dueDate` | `string` | Không | `""` | Hạn hoàn thành định dạng `YYYY-MM-DD`. Ràng buộc: nếu có cả hai ngày thì `dueDate >= startDate`. |
| `tagIds` | `(number \| string)[]` | Không | `[]` | Mảng tham chiếu lỏng tới `Tag.id`. Khi xóa một `Tag`, `removeTagFromTasks` lọc bỏ `tagId` tương ứng khỏi mảng này. |
| `subtasks` | `Subtask[]` | Không | `[]` | Danh sách việc con nhúng trực tiếp bên trong Task. |
| `pinned` | `boolean` | Không | `false` | Ghim công việc lên đầu danh sách khi sắp xếp. |
| `inInbox` | `boolean` | Không | `false` | Đánh dấu đưa vào Smart List `Inbox` (hoặc tự `true` nếu thuộc nhóm có `groupType === "inbox"` khi qua `normalizeTaskView`). |
| `isImportant` | `boolean` | Không | `false` | Trục "Quan trọng" trong Ma trận Eisenhower. |
| `isUrgent` | `boolean` | Không | `false` | Trục "Khẩn cấp" trong Ma trận Eisenhower. |
| `completed` | `boolean` | Không | `isTaskCompleted(rawTask, group?.type)` | Trạng thái hoàn thành. Với task mẫu chưa có trường này, suy diễn từ `group.type === "complete"`. |
| `completedAt` | `string \| null` | Không | `completed ? ISO8601 : null` | Mốc thời gian hoàn thành (ISO timestamp) dùng để vẽ biểu đồ xu hướng và sắp xếp ở Smart List `Completed`. |

**Trường dẫn xuất chỉ có khi qua `normalizeTaskView` (View Model, không lưu trong Repo):**
- `isCompleted`: bản sao boolean của `completed`.
- `groupId`: `group?.id ?? task.status`.
- `groupTitle`: `group?.title || ""`.
- `groupType`: `group?.type || ""`.

---

### 7.2.3. Đối tượng `Subtask` (Việc con)
Nguồn xác minh: `src/schema/task-schema.js` (dòng 11–15), `MemoryRepository.js` (dòng 102–110).

| Thuộc tính | Kiểu dữ liệu | Bắt buộc | Giá trị mặc định | Ý nghĩa & Quy tắc |
| :--- | :--- | :---: | :--- | :--- |
| `id` | `string \| number` | Có | `createSubtaskId(index)` | Định danh subtask dạng `${Date.now()}-${index}-${rand}`. |
| `title` | `string` | Có | — | Tiêu đề việc con. Validate: `1..60` ký tự sau `trim()`. |
| `completed` | `boolean` | Có | `false` | Trạng thái đã xong của việc con. |

---

### 7.2.4. Đối tượng `Tag` (Thẻ)
Nguồn xác minh: `src/schema/tag-schema.js`, `MemoryRepository.js` (dòng 465–509).

| Thuộc tính | Kiểu dữ liệu | Bắt buộc | Giá trị mặc định | Ý nghĩa & Quy tắc |
| :--- | :--- | :---: | :--- | :--- |
| `id` | `number \| string` | Có | `createUniqueNumericId()` | Định danh duy nhất của thẻ. |
| `name` | `string` | Có | — | Tên thẻ (`1..20` ký tự, duy nhất toàn hệ thống theo `normalizeText`). |
| `color` | `string` | Có | `TAG_COLORS[0]` (`"#2563eb"`) | Mã màu hex 6 ký tự (`/^#[0-9a-fA-F]{6}$/`). |

---

### 7.2.5. Đối tượng `CustomFilter` & `FilterConditions`
Nguồn xác minh: `src/schema/filter-schema.js`, `src/utils/task-selectors.js` (`DEFAULT_TASK_FILTERS`), `MemoryRepository.js` (dòng 511–576).

| Thuộc tính | Kiểu dữ liệu | Bắt buộc | Giá trị mặc định | Ý nghĩa & Quy tắc |
| :--- | :--- | :---: | :--- | :--- |
| `id` | `number \| string` | Có | `createUniqueNumericId()` | Định danh bộ lọc. |
| `name` | `string` | Có | — | Tên bộ lọc tùy chỉnh (`1..30` ký tự, không trùng tên). |
| `conditions` | `FilterConditions` | Có | `{ ...DEFAULT_TASK_FILTERS }` | Đối tượng điều kiện lọc nhúng bên trong. |

**Cấu trúc `FilterConditions`:**
- `keyword`: `string` (mặc định `""`)
- `priorities`: `string[]` (mặc định `[]`)
- `groupIds`: `(string \| number)[]` (mặc định `[]` — tham chiếu `Group.id`)
- `tagIds`: `(string \| number)[]` (mặc định `[]` — tham chiếu `Tag.id`)
- `completion`: `"all" \| "active" \| "completed"` (mặc định `"all"`)
- `dueFilter`: `"all" \| "overdue" \| "today" \| "tomorrow" \| "next7days" \| "no_date"` (mặc định `"all"`)
- `pinnedOnly`: `boolean` (mặc định `false`)

---

### 7.2.6. Đối tượng `Habit` (Thói quen)
Nguồn xác minh: `src/hooks/useHabitsLogic.js`, `MemoryRepository.js` (dòng 578–684), `src/utils/habit-utils.js`.

| Thuộc tính | Kiểu dữ liệu | Bắt buộc | Giá trị mặc định | Ý nghĩa & Quy tắc |
| :--- | :--- | :---: | :--- | :--- |
| `id` | `number \| string` | Có | `createUniqueNumericId()` | Định danh duy nhất của thói quen. |
| `name` | `string` | Có | — | Tên thói quen (`1..40` ký tự, duy nhất theo `normalizeText`). |
| `description` | `string` | Không | `""` | Mô tả/lý do, bị cắt tối đa `120` ký tự ở `MemoryRepository`. |
| `goal` | `string` | Không | `""` | Mục tiêu ngắn gọn, bị cắt tối đa `40` ký tự ở `MemoryRepository`. |
| `frequency` | `"daily" \| "custom"` | Có | `"daily"` | Tần suất thực hiện hằng ngày hoặc các thứ tùy chọn. |
| `daysOfWeek` | `number[]` | Có | `[1, 2, 3, 4, 5, 6, 0]` | Mảng thứ trong tuần theo `Date.getDay()` (`0` = CN, `1..6` = T2..T7). Nếu `frequency === "custom"`, yêu cầu ít nhất 1 phần tử. |
| `color` | `string` | Có | `TAG_COLORS[0]` (`"#2563eb"`) | Mã màu hex đại diện. |
| `createdAt` | `string` | Có | `getTodayDateKey()` | Ngày tạo thói quen (`YYYY-MM-DD`), làm mốc bắt đầu tính missed/streak. |
| `completedDates` | `string[]` | Có | `[]` | Mảng các ngày `YYYY-MM-DD` đã hoàn thành (không cho phép ngày `> todayKey`). |

---

### 7.2.7. Đối tượng `PomodoroState` và `PomodoroSession`
Nguồn xác minh: `MemoryRepository.js` (dòng 54–58, 152–158, 686–765), `src/hooks/usePomodoroLogic.js`.

**`PomodoroState` (lưu trong `pomodoroStore`):**
- `durations`: `{ focus: number, shortBreak: number, longBreak: number }` (mặc định `{ focus: 25, shortBreak: 5, longBreak: 15 }`; giới hạn `focus`: 1–180, `shortBreak`/`longBreak`: 1–60).
- `longBreakInterval`: `number` (mặc định `4`, giới hạn `2..8`).
- `autoSwitch`: `boolean` (mặc định `false`).
- `soundEnabled`: `boolean` (mặc định `true`).
- `sessions`: `PomodoroSession[]` (mặc định `[]`, phiên mới nhất chèn lên đầu).

**`PomodoroSession`:**

| Thuộc tính | Kiểu dữ liệu | Bắt buộc | Giá trị mặc định | Ý nghĩa & Quy tắc |
| :--- | :--- | :---: | :--- | :--- |
| `id` | `string` | Có | `createSessionId()` | Định danh phiên `${Date.now()}-${rand}`. |
| `mode` | `"focus" \| "shortBreak" \| "longBreak"` | Có | — | Chế độ phiên vừa hoàn thành. |
| `durationMinutes` | `number` | Có | — | Thời lượng (phút). |
| `durationSeconds` | `number` | Có | — | Thời lượng (giây), dùng để tính tổng phút tập trung. |
| `taskId` | `number \| string \| null` | Không | `null` | Tham chiếu lỏng tới `Task.id` nếu người dùng liên kết task. |
| `taskTitle` | `string` | Không | `""` | Snapshot tên công việc tại thời điểm kết thúc phiên (để hiển thị lịch sử kể cả khi task bị sửa/xóa). |
| `completedAt` | `string` | Có | `new Date().toISOString()` | Thời điểm kết thúc phiên (ISO timestamp). |
| `dateKey` | `string` | Có | `getTodayDateKey()` | Ngày hoàn thành (`YYYY-MM-DD`) dùng cho thống kê ngày/khoảng thời gian. |

---

### 7.2.8. Đối tượng `Settings` (Cài đặt)
Nguồn xác minh: `MemoryRepository.js` (`DEFAULT_SETTINGS`, dòng 60–71), `src/pages/settings/index.jsx`.

| Thuộc tính | Kiểu dữ liệu | Mặc định (`DEFAULT_SETTINGS`) | Các giá trị hợp lệ trên UI |
| :--- | :--- | :--- | :--- |
| `appName` | `string` | `"Task_Todo"` | Chuỗi tối đa 30 ký tự trên input |
| `language` | `"en" \| "vi"` | `"en"` | `"en"`, `"vi"` |
| `dateFormat` | `string` | `"MMM D, YYYY"` | `"MMM D, YYYY"`, `"DD/MM/YYYY"`, `"YYYY-MM-DD"` |
| `weekStartsOn` | `0 \| 1` | `1` | `1` (Thứ Hai), `0` (Chủ Nhật) |
| `confirmBeforeDelete` | `boolean` | `false` | `true` / `false` |
| `themeMode` | `"light" \| "dark" \| "system"` | `"light"` | `"light"`, `"dark"`, `"system"` |
| `accentColor` | `string` | `"#2563eb"` | 6 màu trong `ACCENT_COLORS` (`#2563eb`, `#4f46e5`, `#059669`, `#e11d48`, `#d97706`, `#7c3aed`) |
| `defaultPriority` | `"none" \| "low" \| "medium" \| "high"` | `"none"` | 4 mức trong `TASK_PRIORITIES` |
| `showCompletedTasks` | `boolean` | `true` | `true` / `false` |
| `shortcutsEnabled` | `boolean` | `true` | `true` / `false` |

---

## 7.3. Tổng hợp quan hệ giữa các đối tượng

1. **`Group` — `Task` (Composition 1 → 0..*):** `Group.tasks` chứa trực tiếp các `Task`; mỗi `Task.status` đồng thời lưu `Group.id`. Xóa `Group` sẽ xóa toàn bộ `Task` thuộc nhóm đó.
2. **`Task` — `Subtask` (Composition 1 → 0..*):** `Task.subtasks` chứa trực tiếp các `Subtask`.
3. **`Task` — `Tag` (Association N ↔ N qua `tagIds`):** `Task.tagIds` lưu danh sách `Tag.id`. Khi xóa `Tag`, `useTagsLogic` kích hoạt `removeTagFromTasks` gỡ `tagId` khỏi các task, không xóa `Task`.
4. **`CustomFilter` — `Group` / `Tag` (Weak Reference 0..* ↔ 0..*):** `conditions.groupIds` và `conditions.tagIds` lưu ID tham chiếu lỏng; nếu nhóm hoặc thẻ bị xóa sau khi lưu filter, hàm `filterTasks` đơn giản không khớp ID đó nữa (không có ràng buộc khóa ngoại tự động xóa filter).
5. **`PomodoroSession` — `Task` (Weak Reference 0..* → 0..1):** Lưu `taskId` và snapshot `taskTitle`. Khi xóa `Task`, lịch sử phiên Pomodoro vẫn giữ nguyên `taskTitle` cũ.
6. **`Habit` và `Settings`:** Độc lập với `Group`/`Task` ở tầng lưu trữ, chỉ được đọc chung tại `StatisticsPage` (với `Habit`) và `TodoProvider` (với `Settings`).
