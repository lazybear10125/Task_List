import Swal from "sweetalert2";

export const showSuccessAlert = (title, text) => {
  return Swal.fire({
    title,
    text,
    icon: "success",
    confirmButtonText: "OK",
  });
};

export const showErrorAlert = (title, text) => {
  return Swal.fire({
    title,
    text,
    icon: "error",
    confirmButtonText: "OK",
  });
};

export const showWarningAlert = (title, text) => {
  return Swal.fire({
    title,
    text,
    icon: "warning",
    confirmButtonText: "OK",
  });
};

export const showInforAlert = (title, text) => {
  return Swal.fire({
    title,
    text,
    icon: "info",
    confirmButtonText: "OK",
  });
};
