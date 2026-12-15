import {
  BarChart3,
  CalendarCheck2,
  CalendarDays,
  CalendarRange,
  CheckCircle2,
  Clock,
  Columns3,
  Flame,
  Grid2x2,
  Inbox,
  LayoutGrid,
  ListTodo,
  Search,
  Settings,
  SlidersHorizontal,
  Sunrise,
  Tags,
  Timer,
} from "lucide-react";

export const APP_ROUTES = {
  HOME: "/home",
  INBOX: "/inbox",
  TODAY: "/today",
  TOMORROW: "/tomorrow",
  NEXT_7_DAYS: "/next-7-days",
  ALL_TASKS: "/all-tasks",
  COMPLETED: "/completed",
  SEARCH: "/search",
  CALENDAR: "/calendar",
  KANBAN: "/kanban",
  TIMELINE: "/timeline",
  HABITS: "/habits",
  POMODORO: "/pomodoro",
  MATRIX: "/matrix",
  STATISTICS: "/statistics",
  TAGS: "/tags",
  FILTERS: "/filters",
  SETTINGS: "/settings",
};

export const SIDEBAR_SECTIONS = [
  {
    id: "workspace",
    label: "Workspace",
    items: [
      {
        id: "home",
        label: "All Groups",
        path: APP_ROUTES.HOME,
        icon: LayoutGrid,
        countKey: "groups",
      },
    ],
  },
  {
    id: "general",
    label: "General",
    items: [
      {
        id: "inbox",
        label: "Inbox",
        path: APP_ROUTES.INBOX,
        icon: Inbox,
        countKey: "inbox",
      },
      {
        id: "today",
        label: "Today",
        path: APP_ROUTES.TODAY,
        icon: CalendarCheck2,
        countKey: "today",
      },
      {
        id: "tomorrow",
        label: "Tomorrow",
        path: APP_ROUTES.TOMORROW,
        icon: Sunrise,
        countKey: "tomorrow",
      },
      {
        id: "next-7-days",
        label: "Next 7 Days",
        path: APP_ROUTES.NEXT_7_DAYS,
        icon: CalendarRange,
        countKey: "next7Days",
      },
      {
        id: "all-tasks",
        label: "All Tasks",
        path: APP_ROUTES.ALL_TASKS,
        icon: ListTodo,
        countKey: "allTasks",
      },
      {
        id: "completed",
        label: "Completed",
        path: APP_ROUTES.COMPLETED,
        icon: CheckCircle2,
        countKey: "completed",
      },
    ],
  },
  {
    id: "views",
    label: "Views",
    items: [
      {
        id: "calendar",
        label: "Calendar",
        path: APP_ROUTES.CALENDAR,
        icon: CalendarDays,
      },
      {
        id: "kanban",
        label: "Kanban",
        path: APP_ROUTES.KANBAN,
        icon: Columns3,
      },
      {
        id: "timeline",
        label: "Timeline",
        path: APP_ROUTES.TIMELINE,
        icon: Clock,
      },
    ],
  },
  {
    id: "productivity",
    label: "Productivity",
    items: [
      {
        id: "habits",
        label: "Habit Tracker",
        path: APP_ROUTES.HABITS,
        icon: Flame,
      },
      {
        id: "pomodoro",
        label: "Pomodoro",
        path: APP_ROUTES.POMODORO,
        icon: Timer,
      },
      {
        id: "matrix",
        label: "Eisenhower Matrix",
        path: APP_ROUTES.MATRIX,
        icon: Grid2x2,
      },
      {
        id: "statistics",
        label: "Statistics",
        path: APP_ROUTES.STATISTICS,
        icon: BarChart3,
      },
    ],
  },
  {
    id: "organization",
    label: "Organization",
    items: [
      {
        id: "tags",
        label: "Tags",
        path: APP_ROUTES.TAGS,
        icon: Tags,
        countKey: "tags",
      },
      {
        id: "filters",
        label: "Filters",
        path: APP_ROUTES.FILTERS,
        icon: SlidersHorizontal,
        countKey: "filters",
      },
    ],
  },
];

export const SETTINGS_NAV_ITEM = {
  id: "settings",
  label: "Settings",
  path: APP_ROUTES.SETTINGS,
  icon: Settings,
};

export const PAGE_META = {
  [APP_ROUTES.HOME]: {
    title: "All Groups",
    subtitle: "Manage groups and tasks",
    icon: LayoutGrid,
  },
  [APP_ROUTES.SEARCH]: {
    title: "Search",
    subtitle: "Search across groups and tasks",
    icon: Search,
  },
  [APP_ROUTES.INBOX]: {
    title: "Inbox",
    subtitle: "Uncategorized and inbox tasks",
    icon: Inbox,
    phase: "Phase 3",
    description:
      "Smart Inbox view will display uncategorized tasks and tasks sent to Inbox once Task Management and Smart Lists are implemented in Phase 3.",
  },
  [APP_ROUTES.TODAY]: {
    title: "Today",
    subtitle: "Tasks scheduled for today",
    icon: CalendarCheck2,
    phase: "Phase 3",
    description:
      "Smart Today list will automatically surface tasks due or scheduled for today once due dates and Smart Lists are added in Phase 3.",
  },
  [APP_ROUTES.TOMORROW]: {
    title: "Tomorrow",
    subtitle: "Tasks scheduled for tomorrow",
    icon: Sunrise,
    phase: "Phase 3",
    description:
      "Smart Tomorrow list will automatically display tasks scheduled for tomorrow once date fields are introduced in Phase 3.",
  },
  [APP_ROUTES.NEXT_7_DAYS]: {
    title: "Next 7 Days",
    subtitle: "Upcoming tasks for the week",
    icon: CalendarRange,
    phase: "Phase 3",
    description:
      "Next 7 Days view will aggregate upcoming tasks across the next week in Phase 3.",
  },
  [APP_ROUTES.ALL_TASKS]: {
    title: "All Tasks",
    subtitle: "Unified list of all tasks",
    icon: ListTodo,
    phase: "Phase 3",
    description:
      "All Tasks smart list with sorting, filtering, priorities, tags, and subtasks will be implemented in Phase 3.",
  },
  [APP_ROUTES.COMPLETED]: {
    title: "Completed",
    subtitle: "Finished tasks archive",
    icon: CheckCircle2,
    phase: "Phase 3",
    description:
      "Completed tasks view with completion timestamps and task restoration will be implemented in Phase 3.",
  },
  [APP_ROUTES.TAGS]: {
    title: "Tags",
    subtitle: "Organize tasks with colored tags",
    icon: Tags,
    phase: "Phase 3",
    description:
      "Tag creation, editing, color selection, and multi-tag task filtering will be implemented in Phase 3.",
  },
  [APP_ROUTES.FILTERS]: {
    title: "Filters",
    subtitle: "Multi-condition and custom filters",
    icon: SlidersHorizontal,
    phase: "Phase 3",
    description:
      "Combined filters (priority, status, group, tag, due date) and saved custom filters will be implemented in Phase 3.",
  },
  [APP_ROUTES.CALENDAR]: {
    title: "Calendar",
    subtitle: "Day, Week, and Month scheduling",
    icon: CalendarDays,
    phase: "Phase 4",
    description:
      "Interactive Day, Week, and Month Calendar views with overdue tracking and schedule updates will be implemented in Phase 4.",
  },
  [APP_ROUTES.KANBAN]: {
    title: "Kanban",
    subtitle: "Board view by group or status",
    icon: Columns3,
    phase: "Phase 4",
    description:
      "Kanban board view powered by your real groups and task movement logic will be implemented in Phase 4.",
  },
  [APP_ROUTES.TIMELINE]: {
    title: "Timeline",
    subtitle: "Schedule timeline from start to due date",
    icon: Clock,
    phase: "Phase 4",
    description:
      "Timeline view distinguishing upcoming and overdue tasks across start and due dates will be implemented in Phase 4.",
  },
  [APP_ROUTES.HABITS]: {
    title: "Habit Tracker",
    subtitle: "Daily habits, streaks, and completion rates",
    icon: Flame,
    phase: "Phase 5",
    description:
      "Dedicated Habit Tracker with goals, frequencies, daily check-ins, streaks, and history will be implemented in Phase 5.",
  },
  [APP_ROUTES.POMODORO]: {
    title: "Pomodoro",
    subtitle: "Focus timer linked to your tasks",
    icon: Timer,
    phase: "Phase 5",
    description:
      "Pomodoro focus timer (25/5/15), task linking, notifications, and session history will be implemented in Phase 5.",
  },
  [APP_ROUTES.MATRIX]: {
    title: "Eisenhower Matrix",
    subtitle: "Prioritize by importance and urgency",
    icon: Grid2x2,
    phase: "Phase 5",
    description:
      "Four-quadrant Eisenhower Matrix synced directly with task priority and urgency will be implemented in Phase 5.",
  },
  [APP_ROUTES.STATISTICS]: {
    title: "Statistics",
    subtitle: "Real analytics across tasks, focus, and habits",
    icon: BarChart3,
    phase: "Phase 5",
    description:
      "Real-time charts and productivity metrics powered by your actual tasks, Pomodoro sessions, and habits will be implemented in Phase 5.",
  },
  [APP_ROUTES.SETTINGS]: {
    title: "Settings",
    subtitle: "Preferences, theme, Pomodoro, and shortcuts",
    icon: Settings,
    phase: "Phase 6",
    description:
      "General preferences, light/dark appearance, accent color, date/time format, Pomodoro durations, and keyboard shortcuts will be implemented in Phase 6.",
  },
};

export const getPageMeta = (pathname) => {
  return (
    PAGE_META[pathname] || {
      title: "Page Not Found",
      subtitle: "Task_Todo",
      icon: LayoutGrid,
    }
  );
};
