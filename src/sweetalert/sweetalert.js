import Swal from "sweetalert2";

let defaultAlertButtons = {
  ok: "OK",
  delete: "Delete",
  cancel: "Cancel",
};

export const setSwalButtonLabels = (labels = {}) => {
  defaultAlertButtons = {
    ...defaultAlertButtons,
    ...labels,
  };
};

export const showSuccessAlert = (title, text, options = {}) => {
  return Swal.fire({
    title,
    text,
    icon: "success",
    confirmButtonText: options.confirmButtonText || defaultAlertButtons.ok,
  });
};

export const showErrorAlert = (title, text, options = {}) => {
  return Swal.fire({
    title,
    text,
    icon: "error",
    confirmButtonText: options.confirmButtonText || defaultAlertButtons.ok,
  });
};

export const showWarningAlert = (title, text, options = {}) => {
  return Swal.fire({
    title,
    text,
    icon: "warning",
    confirmButtonText: options.confirmButtonText || defaultAlertButtons.ok,
  });
};

export const showInforAlert = (title, text, options = {}) => {
  return Swal.fire({
    title,
    text,
    icon: "info",
    confirmButtonText: options.confirmButtonText || defaultAlertButtons.ok,
  });
};

export const showConfirmAlert = (title, text, options = {}) => {
  return Swal.fire({
    title,
    text,
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: options.confirmButtonText || defaultAlertButtons.delete,
    cancelButtonText: options.cancelButtonText || defaultAlertButtons.cancel,
    confirmButtonColor: "#dc2626",
  });
};
