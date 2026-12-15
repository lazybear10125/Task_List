# 09. PHÂN TÍCH XỬ LÝ TRẠNG THÁI VÀ LỖI

Một trong những điểm kỹ thuật nổi bật nhất của mã nguồn `Todo_List` hiện tại là cơ chế quản lý vòng đời trạng thái giao diện, khóa tương tác song song, cập nhật lạc quan (Optimistic UI), hoàn tác (Rollback) và chuẩn hóa ánh xạ lỗi.

---

## 9.1. Vòng đời các trạng thái giao diện (UI States)

### 9.1.1. Bootstrap State & Bootstrap Error State (`TodoContext.jsx`, `bootstrap-gate.jsx`)
Khi `TodoProvider` mount lần đầu:
- Trạng thái khởi tạo: `isBootstrapping = true`, `isBootstrapped = false`, `bootstrapError = null`.
- Vì `isWorkspaceReady = isBootstrapped && !isBootstrapping && !bootstrapError` là `false`, ứng dụng chưa render `AppRoutes` mà hiển thị `<BootstrapGate />` với spinner tải (`data-testid="bootstrap-loading"`).
- `TodoProvider` gọi `fetchWorkspaceSnapshot()` chạy `Promise.all` tải 6 domain (`settings`, `todo`, `tag`, `filter`, `habit`, `pomodoro`).
- Dùng biến đếm `bootstrapSeqRef` và `isMountedRef` để đảm bảo nếu người dùng bấm `Retry` hoặc unmount giữa chừng, kết quả của request cũ sẽ bị bỏ qua.
- Nếu có bất kỳ Promise nào reject: `setBootstrapError(normalizeAppError(error))`, `<BootstrapGate />` hiển thị card lỗi (`data-testid="bootstrap-error"`) kèm nút `Retry` (`retryBootstrap`).

### 9.1.2. Mutating State & Concurrency Locking (`useMutationTracker.js`)
- Mỗi thao tác ghi truyền vào `lockKey` (ví dụ `"todo:addTask"`, `"todo:deleteTask:5"`, `"tag:update:2"`) và danh sách `entityKeys` (ví dụ `["task:5"]`, `["group:1"]`).
- Trước khi thực thi: `acquireMutation` kiểm tra:
  1. Nếu `lockKey` đang có trong `actionLocksRef` → từ chối (`return false`), tránh double-click gửi 2 lần.
  2. Nếu bất kỳ `entityKey` nào đang có trong `deletingEntitiesRef` (đang thực hiện xóa) → từ chối (`return false`), tránh sửa/di chuyển một bản ghi đang bị xóa.
- Trong suốt thời gian Promise chạy:
  - Các component đọc `isMutating("task:5")` hoặc `isActionPending("todo:deleteTask:5")` để disable nút bấm, gán `data-mutating="true"` và `aria-busy="true"` (`TaskItem`, `SmartTaskRow`, `GroupItem`, `GroupMenu`, `GroupForm`, `TaskForm`, `TagsPage`, `FiltersPage`, `HabitsPage`, `KanbanPage`, `MatrixPage`).
  - Nút Submit trong `GroupForm` và `TaskForm` đổi nhãn thành `"Saving..."` / `"Đang lưu..."`.
- Khối `finally` của `runOptimisticMutation` luôn gọi `releaseMutation` để giải phóng lock kể cả khi thành công hay lỗi.

### 9.1.3. Optimistic Update, Rollback & Success State (`useOptimisticState.js`)
Mỗi domain hook sở hữu một `useOptimisticState(initialValue, applyOp)`:
- `confirmedRef.current`: giữ bản dữ liệu cuối cùng đã được Repository xác nhận.
- `pendingOpsRef.current`: hàng đợi các thao tác đang chờ (`opId` tăng dần).
- Khi gọi `runOptimisticMutation`:
  1. `enqueueOptimisticOp(op)`: thêm `op` vào `pendingOpsRef`, gọi `recompute()` chạy lại tuần tự `applyOp` trên `confirmedRef.current` để UI phản hồi tức thì (0ms).
  2. Chờ `const result = await execute()`.
  3. Nếu có `isResultValid(result)` và trả về `false` (ví dụ `addTask`/`updateTask` gặp nhóm đích không tồn tại trả `task: null`): gọi `rollbackOptimisticOp(opId)` loại bỏ `op`, chạy `onInvalidResult`.
  4. Nếu thành công: gọi `resolveOptimisticOp(opId, nextConfirmed)` cập nhật `confirmedRef.current` và recompute lại các op còn đang chờ (nếu có); chạy `onSuccess` (thường gọi `showSuccessAlert`).
  5. Nếu `execute()` ném ngoại lệ (`catch (error)`): gọi `rollbackOptimisticOp(opId)` để **hoàn tác UI về trạng thái xác nhận trước đó**, sau đó gọi `formatUserError(error, translator)` và hiển thị `showErrorAlert(title, message)`.

### 9.1.4. Empty State
Tất cả các màn hình đều xử lý trường hợp dữ liệu rỗng rõ ràng kèm hướng dẫn hành động:
- `TaskList`: hiển thị khung nét đứt `"No tasks yet"`.
- `Sidebar`: `"No groups yet"` khi xóa hết nhóm.
- `SmartListPage`: phân biệt giữa *chưa có việc trong danh sách* (nút `Add Task`) và *không khớp bộ lọc* (nút `Reset Filters` + `Add Task`).
- `SearchPage`: phân biệt *chưa nhập từ khóa* (`noKeywordEntered`) và *không tìm thấy* (`SearchX` + `clearKeyword`/`back`).
- `KanbanPage`: khi không có nhóm nào hiện nút `Create Group`; cột rỗng hiện `"Drop tasks here"`.
- `StatisticsPage`: từng biểu đồ có empty state riêng (`statsNoTrendData`, `statsNoPomodoroData`, `statsNoHabitsData`).

---

## 9.2. Cơ chế kiểm tra hợp lệ (Validation)

Dự án áp dụng **hai cách validation song song** tùy từng module:
1. **Zod + React Hook Form (`zodResolver`):**
   - `GroupForm`: `createGroupSchema` kiểm tra rỗng, độ dài `<= 20`, trùng tên; `handleInvalidSubmit` định tuyến lỗi rỗng sang `showInforAlert`, lỗi trùng sang `showErrorAlert`, lỗi độ dài sang inline + `showErrorAlert`.
   - `TaskForm`: `createTaskSchema` kiểm tra `title` (1–20, không trùng), `description` (1–50), `startDate`/`dueDate` hợp lệ (`isValidDateString`) và `dueDate >= startDate` (lỗi gắn vào `path: ["dueDate"]`), `subtasks` (1–60 ký tự ở state cục bộ trước khi add vào mảng).
2. **Kiểm tra thủ công trong Custom Hooks + `SweetAlert2`:**
   - `useTodoLogic`: kiểm tra bổ sung `groups.length === 0`, trùng tên nhóm/task trước khi gọi repo.
   - `useTagsLogic`: kiểm tra rỗng (`showInforAlert`), `> 20` ký tự (`showErrorAlert`), trùng tên (`showErrorAlert`), chế độ `{ silent: true }` cho quick tag trong `TaskForm`.
   - `useFiltersLogic`: kiểm tra rỗng (`showInforAlert`), `> 30` ký tự (`showErrorAlert`), trùng tên (`showErrorAlert`).
   - `useHabitsLogic`: kiểm tra rỗng (`showInforAlert`), `> 40` ký tự (`showErrorAlert`), trùng tên (`showErrorAlert`), `frequency === "custom"` phải có `>= 1` ngày (`showInforAlert`).
   - `usePomodoroLogic` & `MemoryRepository.pomodoro`: tự động kẹp giá trị (`clamp`) bằng `Math.min`/`Math.max` (`focus`: 1–180, `shortBreak`/`longBreak`: 1–60, `longBreakInterval`: 2–8).

---

## 9.3. Chuẩn hóa lỗi HTTP/Mạng và Cơ chế giả lập trong `MemoryRepository`

> **Phân biệt thực tế rất quan trọng:** Hiện tại ứng dụng **không có HTTP API** nên **không có lỗi HTTP thật từ máy chủ**. Toàn bộ mã xử lý 401/403/404/409/422/500/Network Error trong `src/utils/error-mapper.js` được thiết kế sẵn và hiện chỉ được kích hoạt thông qua cơ chế **giả lập lỗi (Simulator)** của `MemoryRepository`.

### 9.3.1. Cơ chế giả lập lỗi (`MemoryRepository.js`, dòng 17–52, 134–145)
Hàm `wrapDomain(domain, domainObj, getSimulator)` bọc mọi method bất đồng bộ của 6 domain:
- Đọc simulator từ `options.simulator` hoặc `globalThis.__MEMORY_REPO_SIMULATOR__`.
- Nếu `simulator({ domain, method, args })` trả về `{ delayMs, error }`:
  - Chờ `delayMs` mili-giây (`waitMs`) để mô phỏng độ trễ mạng (giúp kiểm tra `BootstrapGate`, `isMutating`, `isActionPending`, rollback khi thao tác nhanh).
  - Nếu có `directive.error`, chuyển thành `RepositoryError` (`toRepositoryError`) và ném ra ngoại lệ.

### 9.3.2. Bảng ánh xạ mã lỗi chuẩn hóa (`src/utils/error-mapper.js`)
Hàm `normalizeAppError(error)` phân loại lỗi theo thứ tự ưu tiên sau:

| Điều kiện đầu vào | `ERROR_CODES` | `titleKey` (`i18n.js`) | `messageKey` (`i18n.js`) | Ghi chú hiện trạng |
| :--- | :--- | :--- | :--- | :--- |
| `status === 401` | `UNAUTHORIZED` | `errUnauthorizedTitle` | `errUnauthorizedMsg` | Chỉ xảy ra nếu simulator ném lỗi 401 (chưa có Auth thật) |
| `status === 403` | `FORBIDDEN` | `errForbiddenTitle` | `errForbiddenMsg` | Chỉ xảy ra nếu simulator ném lỗi 403 |
| `status === 404` | `NOT_FOUND` | `errNotFoundTitle` | `errNotFoundMsg` | Chỉ xảy ra nếu simulator ném lỗi 404 |
| `status === 409` | `CONFLICT` | `errConflictTitle` | `errConflictMsg` | Chỉ xảy ra nếu simulator ném lỗi 409 |
| `status === 422` | `VALIDATION_ERROR` | `errValidationTitle` | `errValidationMsg` | Chỉ xảy ra nếu simulator ném lỗi 422 |
| `status >= 500` | `SERVER_ERROR` | `errServerTitle` | `errServerMsg` | Chỉ xảy ra nếu simulator ném lỗi 5xx |
| `isLikelyNetworkError` (`status === 0`, `isNetworkError === true`, mã `ERR_NETWORK`/`ECONNABORTED`/`ETIMEDOUT`/`ECONNREFUSED`, `TypeError` `"failed to fetch"`...) | `NETWORK_ERROR` | `errNetworkTitle` | `errNetworkMsg` | Chỉ xảy ra nếu simulator giả lập lỗi mạng |
| Khớp `error.code` trong `CODE_MAPPING` | Mã tương ứng | Tương ứng | Tương ứng | Dự phòng theo `code` |
| Các lỗi còn lại | `UNKNOWN_ERROR` | `errUnknownTitle` | `errUnknownMsg` | Fallback mặc định |

### 9.3.3. Thư viện thông báo (`src/sweetalert/sweetalert.js`)
Toàn bộ cảnh báo người dùng dùng `SweetAlert2` (`sweetalert2` `^11.26.26`) với 5 hàm:
- `showSuccessAlert(title, text, options)` (`icon: "success"`)
- `showErrorAlert(title, text, options)` (`icon: "error"`)
- `showWarningAlert(title, text, options)` (`icon: "warning"`)
- `showInforAlert(title, text, options)` (`icon: "info"`)
- `showConfirmAlert(title, text, options)` (`icon: "warning"`, `showCancelButton: true`, `confirmButtonColor: "#dc2626"`)
- Nhãn nút `OK`, `Delete`, `Cancel` được tự động đồng bộ theo ngôn ngữ đang chọn thông qua `setSwalButtonLabels` trong `useSettingsLogic.js`, và popup được style hỗ trợ Dark Mode qua `.swal2-popup` trong `src/index.css`.
