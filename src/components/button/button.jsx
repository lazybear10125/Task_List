const BUTTON_STYLES = {
  add: "bg-[#2563eb] hover:bg-[#1d4ed8] text-white border-0",
  edit: "bg-[#eff6ff] hover:bg-[#dbeafe] text-[#2563eb] border-0",
  delete:
    "bg-[#fef2f2] hover:bg-[#fee2e2] text-[#dc2626] border border-[#fecaca]",
  search:
    "bg-[#eff6ff] hover:bg-[#dbeafe]  text-[#000] border border-[#bfdbfe]",
  save: "bg-[#2563eb] hover:bg-[#1d4ed8] text-white border-0",
  cancel:
    "bg-[#f1f5f9] hover:bg-[#e2e8f0] text-[#475569] border border-[#cbd5e1]",
  menu: "bg-[#f1f5f9] hover:bg-[#e2e8f0] text-[#475569] border border-[#cbd5e1]",
  item_menu:
    "w-full flex gap-2 px-3 text-[#475569] border border-[#cbd5e1] rounded-md hover:bg-[#e2e8f0] duration-200 hover:font-bold",
  reset:
    " flex gap-1 px-1 text-[#475569] border border-[#cbd5e1] rounded-md hover:bg-[#e2e8f0] duration-200 hover:font-bold text #000",
};

const Button = ({
  variant = "add",
  type = "button",
  onClick,
  children,
  className = "",
  disabled = false,
  ...props
}) => {
  const selectedButtonStyle = BUTTON_STYLES[variant] || BUTTON_STYLES.add;

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={` cursor-pointer font-semibold rounded-lg px-3.5 py-2 text-sm transition-colors inline-flex items-center justify-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed ${selectedButtonStyle} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;
