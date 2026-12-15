import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";

import { APP_ROUTES } from "../../constants/navigation";
import defaultGroups from "../../constants/default-groups";
import { showSuccessAlert } from "../../sweetalert";

const cloneDefaultGroups = () =>
  defaultGroups.map((group) => ({
    ...group,
    tasks: (group.tasks || []).map((task) => ({ ...task })),
  }));

export const useHeaderLogic = ({
  groups = [],
  setGroups,
  onClearSelection,
} = {}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const isSearchPage = location.pathname === APP_ROUTES.SEARCH;
  const urlKeyword = isSearchPage ? (searchParams.get("q") || "").trim() : "";

  const {
    control,
    register,
    getValues,
    setValue,
    clearErrors,
    formState: { errors },
  } = useForm({
    defaultValues: {
      groupTitle: urlKeyword,
    },
  });

  const searchInputValue =
    useWatch({
      control,
      name: "groupTitle",
    }) || "";

  useEffect(() => {
    setValue("groupTitle", urlKeyword);
  }, [urlKeyword, setValue]);

  const handleOpenMenu = () => {
    setIsMenuOpen(true);
  };

  const handleCloseMenu = () => {
    setIsMenuOpen(false);
  };

  const handleSearchGroup = (explicitKeyword) => {
    clearErrors("groupTitle");

    const rawKeyword =
      typeof explicitKeyword === "string"
        ? explicitKeyword
        : getValues("groupTitle") || "";
    const keyword = rawKeyword.trim();

    if (typeof explicitKeyword === "string") {
      setValue("groupTitle", keyword);
    }

    if (keyword) {
      const from = !isSearchPage
        ? `${location.pathname}${location.search}`
        : location.state?.from;

      navigate(`${APP_ROUTES.SEARCH}?q=${encodeURIComponent(keyword)}`, {
        state: from ? { from } : undefined,
      });
      return;
    }

    navigate(APP_ROUTES.HOME);
  };

  const handleClearSearchInput = () => {
    clearErrors("groupTitle");
    setValue("groupTitle", "");
    if (isSearchPage) {
      navigate(APP_ROUTES.SEARCH, {
        replace: true,
        state: location.state,
      });
    }
  };

  const handleNavigateHome = () => {
    clearErrors("groupTitle");
    setValue("groupTitle", "");
    onClearSelection?.();
    navigate(APP_ROUTES.HOME);
  };

  const handleResetGroups = () => {
    setGroups?.(cloneDefaultGroups());
    clearErrors("groupTitle");
    setValue("groupTitle", "");
    onClearSelection?.();
    navigate(APP_ROUTES.HOME);
    showSuccessAlert("Reset groups to default");
  };

  const normalizedKeyword = urlKeyword.toLowerCase();

  const filteredGroups =
    isSearchPage && normalizedKeyword !== ""
      ? groups.filter((group) =>
          (group.title || "").toLowerCase().includes(normalizedKeyword),
        )
      : groups;

  const isGroupNotFound =
    isSearchPage && normalizedKeyword !== "" && filteredGroups.length === 0;

  return {
    register,
    searchInputValue,
    urlKeyword,
    groupTitleError: errors.groupTitle?.message || "",
    filteredGroups,
    isSearchPage,
    isMenuOpen,
    isGroupNotFound,
    handleOpenMenu,
    handleCloseMenu,
    handleSearchGroup,
    handleClearSearchInput,
    handleNavigateHome,
    handleResetGroups,
  };
};

export default useHeaderLogic;
