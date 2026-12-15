# 06. CẤU TRÚC MÃ NGUỒN CHI TIẾT

Tài liệu này mô tả đầy đủ cấu trúc thư mục và vai trò từng tệp trong `/home/bear/Projects/Todo_List/src/` cùng các tệp cấu hình gốc.

---

## 6.1. Cấu trúc thư mục gốc của dự án

```text
Todo_List/
├── index.html                  # HTML entry, mount <div id="root"> và /src/main.jsx
├── package.json                # Khai báo dependencies, devDependencies và scripts (dev, build, lint, preview)
├── package-lock.json           # Lockfile cố định phiên bản các gói npm
├── vite.config.js              # Cấu hình Vite + React + Tailwind v4 + manualChunks
├── eslint.config.js            # Cấu hình ESLint 10 flat config (js, react-hooks, react-refresh)
├── README.md                   # Ghi chú phát triển ban đầu của tác giả (checklist Tailwind, Zod, responsive)
├── public/
│   └── favicon.svg             # Biểu tượng ứng dụng
├── dist/                       # Thư mục đầu ra sau khi chạy `npm run build`
├── backend/                    # [CHƯA TÍCH HỢP - untracked] Mã nguồn Spring Boot nằm độc lập, không được `src/` gọi tới
├── docs/                       # Thư mục tài liệu báo cáo thực tập (tạo mới cho nhiệm vụ tài liệu)
└── src/                        # Toàn bộ mã nguồn ứng dụng Web Todo_List
```

---

## 6.2. Chi tiết thư mục `src/`

### 6.2.1. Tệp gốc & Định tuyến
| Đường dẫn | Vai trò & Thành phần chính |
| :--- | :--- |
| `src/main.jsx` | Khởi tạo React root với `<StrictMode>`, import `App.jsx` và `index.css`. |
| `src/App.jsx` | Bao bọc `<BrowserRouter>`, `<TodoProvider>` và `<AppRoutes />`. |
| `src/index.css` | Nạp `@import "tailwindcss";`, định nghĩa biến `--app-accent*`, quy tắc `[data-accent-bg]`, `[data-accent-active]` và toàn bộ bộ chọn override cho Dark Mode `[data-theme="dark"]` (kể cả `.swal2-popup` và `.recharts-default-tooltip`). |
| `src/routes/app-router.jsx` | Định nghĩa toàn bộ 18 routes + route `*` (`NotFoundPage`), `HomePage` import trực tiếp, 13 page còn lại `lazy()` trong `<Suspense fallback={<RouteLoader />}>`. |

### 6.2.2. Thư mục `src/constants/`
| Tệp | Mô tả chi tiết |
| :--- | :--- |
| `src/constants/default-groups.js` | Mảng `defaultGroups` gồm 6 nhóm mặc định (`To do`, `In progress`, `Complete`, `Animal`, `Zoo`, `Name`), mỗi nhóm có 3 task mẫu (tổng 18 task từ `Task1` đến `Task18`). |
| `src/constants/navigation.js` | Định nghĩa `APP_ROUTES` (18 đường dẫn), `SIDEBAR_SECTIONS` (5 phân khu: `workspace`, `general`, `views`, `productivity`, `organization`), `SETTINGS_NAV_ITEM`, `PAGE_META` và `getPageMeta(pathname)`. |
| `src/constants/i18n.js` | Từ điển song ngữ `TRANSLATIONS.en` và `TRANSLATIONS.vi`, ánh xạ `ROUTE_LABEL_KEYS`, `ROUTE_SUBTITLE_KEYS` và hàm `getTranslator(language)` có nội suy tham số `{key}`. |

### 6.2.3. Thư mục `src/context/`
- **`src/context/TodoContext.jsx`**:
  - Tạo `TodoContext` và export `TodoProvider`, `useTodoContext` (ném lỗi nếu dùng ngoài Provider), `useOptionalTodoContext` (trả `null` nếu ngoài Provider — giúp component dùng độc lập), `useTranslation`.
  - Quản lý bootstrap (`isBootstrapping`, `isBootstrapped`, `bootstrapError`, `retryBootstrap`), điều hướng nhóm (`selectedGroupId`, `pendingScrollGroupId`, `selectGroup`, `clearSelectedGroup`, `resetAllGroups`), trạng thái sidebar (`isSidebarCollapsed`, `isMobileSidebarOpen`, `handleToggleSidebar`, v.v.) và phím tắt toàn cục.

### 6.2.4. Thư mục `src/components/`
| Nhóm / Tệp | Props & Chức năng chính |
| :--- | :--- |
| `src/components/index.js` | Barrel export cho các component cốt lõi (`Button`, `GroupForm`, `GroupItem`, `GroupList`, `GroupMenu`, `TaskForm`, `TaskItem`, `TaskList`, `Header`, `Sidebar`, `MainLayout`, `Modal`). |
| `src/components/bootstrap-gate.jsx` | Props: `{ isBootstrapping, error, onRetry, t }`. Hiển thị màn hình chờ tải workspace hoặc card lỗi kèm nút `Retry` khi bootstrap thất bại. |
| `src/components/modal.jsx` | Props: `{ isOpen, onClose, title, maxWidthClass, children }`. Modal phủ màn hình, khóa cuộn `document.body`, đóng khi bấm `Esc` hoặc click nền ngoài. |
| `src/components/button/button.jsx` | Props: `{ variant, type, onClick, children, className, disabled, ...props }`. Hỗ trợ 8 variants: `add`, `edit`, `delete`, `search`, `save`, `cancel`, `menu`, `item_menu`, `reset`. |
| `src/components/layout/main-layout.jsx` | Khung giao diện chính gồm `<Sidebar />`, `<Header />`, `<main><Outlet /></main>` và 2 `<Modal />` toàn cục cho `GroupForm` và `TaskForm`. |
| `src/components/sidebar/sidebar.jsx` | Thanh điều hướng trái. Desktop (`lg+`): `sticky top-0 h-screen`, thu gọn còn `72px` kèm tooltip nổi `SidebarTooltip`. Mobile/Tablet: drawer `motion.aside` trượt từ trái. Hiển thị brand, profile workspace, 5 nhóm nav, danh sách `groups` hiện có kèm nút `+`, nút Reset và Settings. |
| `src/components/header/header.jsx` | Thanh tiêu đề `sticky top-0`: nút toggle sidebar, tiêu đề/phụ đề trang hiện tại, form tìm kiếm (`data-search-input="true"`), nút `Add Task`, menu `Quick Actions` (`Add Group`, `Add Task`, `All Groups Board`, `Reset Default Groups`, `Settings`), nút avatar mở `Settings`. |
| `src/components/header/useHeaderLogic.jsx` | Hook form tìm kiếm Header bằng `react-hook-form`, đồng bộ từ khóa với URL `?q=...`, lưu `location.state.from` để nút Back trên trang Search quay đúng trang trước. *(Chứa cả một số hàm cũ từ menu cũ như `isMenuOpen`, `handleResetGroups` chưa được `Header` dùng).* |
| `src/components/header/menu/menu-prop.jsx` & `index.jsx` | Component `MenuProp` (drawer trượt cũ). Hiện không được import ở bất kỳ file nào khác trong `src/`. |
| `src/components/group/group-list.jsx` | Props: `{ groups, allGroups, onStatusChange, onAddTask, onEditGroup, onDeleteGroup, onDeleteTask, onEditTask, onOpenAddGroup }`. Render lưới 1/2/4 cột các `GroupItem` + nút `+` thêm nhóm. |
| `src/components/group/group-item.jsx` | Props: `{ group, allGroups, ...handlers }`. Card nhóm (`id="group-{id}"`, `data-mutating`) chứa tiêu đề, `GroupMenu` và `TaskList`. |
| `src/components/group/group-menu.jsx` | Props: `{ group, onAddTask, onEditGroup, onDeleteGroup }`. Menu 3 chấm mở dropdown chứa 3 nút `Add Task`, `Edit Group`, `Delete Group` (tự disable theo `isActionPending`). |
| `src/components/group/group-form.jsx` | Props: `{ groups, groupToEdit, onClose, onSaveGroup }`. Form tạo/sửa nhóm dùng `react-hook-form` + `createGroupSchema` + `SweetAlert2`. |
| `src/components/group/task/task-list.jsx` | Props: `{ tasks, allGroups, onStatusChange, onDeleteTask, onEditTask }`. Render danh sách `TaskItem` hoặc empty box `"No tasks yet"`. |
| `src/components/group/task/task-item.jsx` | Props: `{ task, allGroups, onStatusChange, onDeleteTask, onEditTask }`. Thẻ task rút gọn dùng trong `GroupItem` (hiển thị tiêu đề, mô tả, nút Edit/Delete, dropdown chuyển nhóm). |
| `src/components/group/task/task-form.jsx` | Props: `{ groups, tags, defaultStatus, defaultValuesOverride, taskToEdit, onCreateTag, onClose, onSaveTask }`. Form đầy đủ tất cả thuộc tính Task, tạo nhanh Tag nội tuyến, thêm/tick/xóa Subtasks và 5 checkbox tùy chọn (`pinned`, `inInbox`, `completed`, `isImportant`, `isUrgent`). |
| `src/components/task/smart-task-row.jsx` | Props: `{ task, allGroups, tags, onToggleComplete, onTogglePin, onToggleSubtask, onStatusChange, onEditTask, onDeleteTask, onSelectGroup }`. Hàng hiển thị công việc đầy đủ dùng chung ở `SmartListPage`, `SearchPage`, `TagsPage`, `FiltersPage`, `CalendarPage`. |
| `src/components/task/task-toolbar.jsx` | Props: `{ sortBy, onSortChange, priorityFilter, onPriorityFilterChange, tagFilter, onTagFilterChange, tags, totalCount, filteredCount, onResetFilters }`. Thanh lọc & sắp xếp nhanh cho `SmartListPage`. |

### 6.2.5. Thư mục `src/hooks/` và `src/pages/todo/useTodoLogic.jsx`
| Hook | State & Dữ liệu trả về | Component / Hook sử dụng |
| :--- | :--- | :--- |
| `src/pages/todo/useTodoLogic.jsx` | Quản lý `groups`, trạng thái mở/đóng `showTaskModal`, `showGroupModal`, `editTask`, `editGroup`, `defaultStatus`, `taskModalDefaults`; cung cấp toàn bộ handler CRUD group/task, move, toggle complete/pin/subtask, update dates/quadrant, remove tag from tasks, reset groups. | `TodoContext` → lan truyền tới `MainLayout`, `TodoPage`, `SmartListPage`, `SearchPage`, `TagsPage`, `FiltersPage`, `CalendarPage`, `KanbanPage`, `TimelinePage`, `MatrixPage`. |
| `src/hooks/useTagsLogic.js` | Quản lý `tags`, `hydrateTags`, `handleAddTag` (hỗ trợ `{ silent }`), `handleUpdateTag`, `handleDeleteTag`. | `TodoContext` → `TagsPage`, `TaskForm`, `SmartTaskRow`, `TaskToolbar`. |
| `src/hooks/useFiltersLogic.js` | Quản lý `customFilters`, `hydrateFilters`, `handleSaveCustomFilter`, `handleDeleteCustomFilter`. | `TodoContext` → `FiltersPage`, `Sidebar`. |
| `src/hooks/useHabitsLogic.js` | Quản lý `habits`, `hydrateHabits`, `handleAddHabit`, `handleUpdateHabit`, `handleDeleteHabit`, `handleToggleHabitDate`. | `TodoContext` → `HabitsPage`, `StatisticsPage`. |
| `src/hooks/usePomodoroLogic.js` | Quản lý `durations`, `mode`, `secondsLeft`, `isRunning`, `hasStarted`, `autoSwitch`, `soundEnabled`, `notificationsEnabled`, `linkedTaskId`, `sessions`, `focusCycleCount`, `longBreakInterval`, `pomodoroStats`; timer interval `250ms`, âm thanh Web Audio & Browser Notification. | `TodoContext` → `PomodoroPage`, `SettingsPage`, `StatisticsPage`. |
| `src/hooks/useSettingsLogic.js` | Quản lý `settings`, `resolvedTheme`, `activeAccent`, `hydrateSettings`, `updateSettings`, `resetSettings`; đồng bộ DOM (`data-theme`, `--app-accent*`, `lang`, `title`, nhãn nút SweetAlert). | `TodoContext` → `SettingsPage`, `Sidebar`, `SmartTaskRow`, `CalendarPage`, `TimelinePage`, `HabitsPage`, `PomodoroPage`, `MatrixPage`, `StatisticsPage`. |
| `src/hooks/useOptimisticState.js` | Cung cấp `useLatestRef`, `useOptimisticState` và hàm `runOptimisticMutation`. | Tất cả 6 domain hooks. |
| `src/hooks/useMutationTracker.js` | Quản lý `mutatingIds`, `pendingActionKeys`, `hasPendingMutations`, `acquireMutation`, `releaseMutation`, `isMutating`, `isActionPending`. | `TodoContext`, 6 domain hooks, `GroupItem`, `GroupMenu`, `GroupForm`, `TaskItem`, `TaskForm`, `SmartTaskRow`, `TagsPage`, `FiltersPage`, `HabitsPage`, `KanbanPage`, `MatrixPage`. |
| `src/hooks/useKeyboardShortcuts.js` | Export `KEYBOARD_SHORTCUTS` và hook lắng nghe `keydown` toàn cục (`N`, `/`, `Esc`, chord `G + H/I/T/C/K/S`). | `TodoContext`, `SettingsPage` (đọc `KEYBOARD_SHORTCUTS`). |
| `src/hooks/useScrollHeader.js` | Hook ẩn header khi cuộn quá `150px` dùng `useScroll`/`useMotionValueEvent`. **Hiện chưa được import ở đâu trong dự án.** | Không có. |

### 6.2.6. Thư mục `src/repositories/`, `src/schema/`, `src/utils/`, `src/sweetalert/`
| Thư mục / Tệp | Chức năng cụ thể |
| :--- | :--- |
| `src/repositories/contracts/*.js` | 6 tệp định nghĩa contract và JSDoc cho từng domain (`todo`, `tag`, `filter`, `habit`, `pomodoro`, `settings`). |
| `src/repositories/idGenerator.js` | `createUniqueNumericId(existingIds)` (dựa trên `Date.now()` tăng dần nếu trùng), `createSubtaskId(index)`, `createSessionId()`. |
| `src/repositories/memory/MemoryRepository.js` | Cài đặt `createMemoryRepository(options)`, chứa `DEFAULT_POMODORO_DURATIONS`, `DEFAULT_SETTINGS`, 6 store trong RAM, `createSerialQueue`, `normalizeTaskRecord`, `wrapDomain`. |
| `src/repositories/repositoryFactory.js` | `createRepositories`, `getRepositories`, `resetDefaultRepositoriesForTesting`. |
| `src/schema/normalize.js` | `normalizeText = (text) => (text || "").trim().toLowerCase()`. |
| `src/schema/group-schema.js` | `groupSchema` và `createGroupSchema(groups, currentGroupId, t)`. |
| `src/schema/task-schema.js` | `TASK_PRIORITIES`, `subtaskSchema`, `createTaskSchema(groups, currentTaskId, t)`, `taskSchema`. |
| `src/schema/tag-schema.js` | `TAG_COLORS` (8 mã màu hex), `tagSchema`, `createTagSchema(tags, currentTagId)`. |
| `src/schema/filter-schema.js` | `createCustomFilterSchema(filters, currentFilterId)`. |
| `src/utils/date-utils.js` | 15 hàm xử lý ngày theo **giờ địa phương (`YYYY-MM-DD`)** không bị lệch múi giờ UTC: `toLocalDateKey`, `parseDateKey`, `isValidDateString`, `getTodayDateKey`, `addDaysToKey`, `addMonthsToKey`, `getOffsetDateKey`, `getTomorrowDateKey`, `getStartOfWeekKey`, `getWeekDays`, `getMonthGridDays` (42 ô), `getMonthDays`, `getDaysInRange`, `diffDaysBetweenKeys`, `isOverdueDate`, `formatDisplayDate`, `formatFullDateLabel`, `formatMonthYearLabel`. |
| `src/utils/task-selectors.js` | `getTaskEffectiveRange`, `doesTaskOccurOnDate`, `PRIORITY_WEIGHT`, `isTaskCompleted`, `normalizeTaskView`, `flattenTasks`, `getSmartListTasks`, `getOverdueTasks`, `getSidebarCounts`, `DEFAULT_TASK_FILTERS`, `filterTasks`, `sortTasks`, `searchGroupsAndTasks`. |
| `src/utils/habit-utils.js` | `WEEKDAY_OPTIONS`, `isHabitScheduledOnDate`, `getHabitDayStatus`, `calculateHabitStats`. |
| `src/utils/error-mapper.js` | `ERROR_CODES`, `RepositoryError`, `normalizeAppError(error)`, `formatUserError(error, t)`. |
| `src/sweetalert/sweetalert.js` & `index.js` | Wrapper `Swal.fire`: `setSwalButtonLabels`, `showSuccessAlert`, `showErrorAlert`, `showWarningAlert`, `showInforAlert`, `showConfirmAlert`. |

### 6.2.7. Thư mục `src/pages/` (15 thư mục con)
- `home/index.jsx` → bọc `TodoPage`.
- `todo/index.jsx` + `todo/useTodoLogic.jsx` → bảng nhóm chính, xử lý smooth scroll tới `group-${pendingScrollGroupId}`.
- `smart-list/index.jsx` → dùng chung cho 6 Smart Lists (`/inbox`, `/today`, `/tomorrow`, `/next-7-days`, `/all-tasks`, `/completed`).
- `search/index.jsx` → kết quả tìm kiếm nhóm & task + bộ lọc phụ.
- `tags/index.jsx` → CRUD thẻ + danh sách task theo thẻ.
- `filters/index.jsx` → bộ lọc đa điều kiện + CRUD bộ lọc tùy chỉnh.
- `calendar/index.jsx` → lịch Tháng/Tuần/Ngày + kéo-thả ngày + việc chưa lên lịch.
- `kanban/index.jsx` → bảng Kanban theo nhóm + kéo-thả cột + bộ lọc.
- `timeline/index.jsx` → dòng thời gian Day/Week/Month + thanh tiến độ + việc chưa lên lịch.
- `habits/index.jsx` → tạo/sửa/xóa thói quen + tick tuần/tháng + lịch sử tháng.
- `pomodoro/index.jsx` → đồng hồ đếm ngược SVG + liên kết task + tùy chỉnh + lịch sử phiên.
- `matrix/index.jsx` → ma trận Eisenhower 4 góc + kéo-thả + thêm nhanh vào từng góc.
- `statistics/index.jsx` → 6 KPI + 4 biểu đồ Recharts + tiến độ thói quen.
- `settings/index.jsx` → 6 khối cài đặt (General, Appearance, Task Settings, Productivity Pomodoro, Keyboard Shortcuts, About).
- `not-found/index.jsx` → trang báo route không hợp lệ + nút về `/home`.
