import { Navigate, Route, Routes } from "react-router-dom";

import { MainLayout } from "../components";
import { APP_ROUTES } from "../constants/navigation";
import HomePage from "../pages/home";
import ModulePlaceholderPage from "../pages/module-placeholder";
import NotFoundPage from "../pages/not-found";
import SearchPage from "../pages/search";

const MODULE_PLACEHOLDER_PATHS = [
  APP_ROUTES.INBOX,
  APP_ROUTES.TODAY,
  APP_ROUTES.TOMORROW,
  APP_ROUTES.NEXT_7_DAYS,
  APP_ROUTES.ALL_TASKS,
  APP_ROUTES.COMPLETED,
  APP_ROUTES.CALENDAR,
  APP_ROUTES.KANBAN,
  APP_ROUTES.TIMELINE,
  APP_ROUTES.HABITS,
  APP_ROUTES.POMODORO,
  APP_ROUTES.MATRIX,
  APP_ROUTES.STATISTICS,
  APP_ROUTES.TAGS,
  APP_ROUTES.FILTERS,
  APP_ROUTES.SETTINGS,
];

const AppRoutes = () => {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<Navigate to={APP_ROUTES.HOME} replace />} />
        <Route path={APP_ROUTES.HOME} element={<HomePage />} />
        <Route path={APP_ROUTES.SEARCH} element={<SearchPage />} />

        {MODULE_PLACEHOLDER_PATHS.map((path) => (
          <Route key={path} path={path} element={<ModulePlaceholderPage />} />
        ))}

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
};

export default AppRoutes;
