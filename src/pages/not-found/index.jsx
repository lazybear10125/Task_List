import { useNavigate } from "react-router-dom";
import { AlertCircle, LayoutGrid } from "lucide-react";

import { Button } from "../../components";
import { APP_ROUTES } from "../../constants/navigation";
import { useTranslation } from "../../context/TodoContext";

const NotFoundPage = () => {
  const navigate = useNavigate();
  const t = useTranslation();

  return (
    <div className="container mx-auto w-full min-w-0 p-4 sm:p-6">
      <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xs space-y-4">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-600">
          <AlertCircle className="w-6 h-6" />
        </span>
        <div>
          <h2 className="m-0 text-xl font-bold text-slate-900">
            {t("pageNotFound")}
          </h2>
          <p className="m-0 mt-1.5 text-sm text-slate-500">
            {t("pageNotFoundDesc")}
          </p>
        </div>
        <div className="pt-2">
          <Button
            type="button"
            variant="add"
            onClick={() => navigate(APP_ROUTES.HOME)}
          >
            <LayoutGrid className="w-4 h-4" />
            {t("goToAllGroups")}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;
