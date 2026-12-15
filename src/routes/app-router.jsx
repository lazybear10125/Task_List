import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";

import { MainLayout } from "../components";
import { APP_ROUTES } from "../constants/navigation";
import { useTranslation } from "../context/TodoContext";
import HomePage from "../pages/home";

const CalendarPage = lazy(() => import("../pages/calendar"));
const FiltersPage = lazy(() => import("../pages/filters"));
const HabitsPage = lazy(() => import("../pages/habits"));
const KanbanPage = lazy(() => import("../pages/kanban"));
const MatrixPage = lazy(() => import("../pages/matrix"));
const NotFoundPage = lazy(() => import("../pages/not-found"));
const PomodoroPage = lazy(() => import("../pages/pomodoro"));
const SearchPage = lazy(() => import("../pages/search"));
const SettingsPage = lazy(() => import("../pages/settings"));
const SmartListPage = lazy(() => import("../pages/smart-list"));
const StatisticsPage = lazy(() => import("../pages/statistics"));
const TagsPage = lazy(() => import("../pages/tags"));
const TimelinePage = lazy(() => import("../pages/timeline"));

const SMART_LIST_PATHS = [
  APP_ROUTES.INBOX,
  APP_ROUTES.TODAY,
  APP_ROUTES.TOMORROW,
  APP_ROUTES.NEXT_7_DAYS,
  APP_ROUTES.ALL_TASKS,
  APP_ROUTES.COMPLETED,
];

const RouteLoader = () => {
  const t = useTranslation();
  return (
    <div className="p-6 text-center text-sm text-slate-500">
      {t("loadingView")}
    </div>
  );
};

const withSuspense = (element) => (
  <Suspense fallback={<RouteLoader />}>{element}</Suspense>
);

const AppRoutes = () => {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<Navigate to={APP_ROUTES.HOME} replace />} />
        <Route path={APP_ROUTES.HOME} element={<HomePage />} />
        <Route path={APP_ROUTES.SEARCH} element={withSuspense(<SearchPage />)} />
        <Route
          path={APP_ROUTES.FILTERS}
          element={withSuspense(<FiltersPage />)}
        />
        <Route path={APP_ROUTES.TAGS} element={withSuspense(<TagsPage />)} />
        <Route
          path={APP_ROUTES.CALENDAR}
          element={withSuspense(<CalendarPage />)}
        />
        <Route path={APP_ROUTES.KANBAN} element={withSuspense(<KanbanPage />)} />
        <Route
          path={APP_ROUTES.TIMELINE}
          element={withSuspense(<TimelinePage />)}
        />
        <Route
          path={APP_ROUTES.POMODORO}
          element={withSuspense(<PomodoroPage />)}
        />
        <Route path={APP_ROUTES.HABITS} element={withSuspense(<HabitsPage />)} />
        <Route path={APP_ROUTES.MATRIX} element={withSuspense(<MatrixPage />)} />
        <Route
          path={APP_ROUTES.STATISTICS}
          element={withSuspense(<StatisticsPage />)}
        />
        <Route
          path={APP_ROUTES.SETTINGS}
          element={withSuspense(<SettingsPage />)}
        />

        {SMART_LIST_PATHS.map((path) => (
          <Route
            key={path}
            path={path}
            element={withSuspense(<SmartListPage />)}
          />
        ))}

        <Route path="*" element={withSuspense(<NotFoundPage />)} />
      </Route>
    </Routes>
  );
};

export default AppRoutes;
