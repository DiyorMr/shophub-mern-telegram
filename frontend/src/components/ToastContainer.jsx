import useToastStore from "../store/toastStore";

const typeStyles = {
  success: "bg-green-600",
  error: "bg-red-600",
  info: "bg-gray-800 dark:bg-gray-700",
};

const ToastContainer = () => {
  const { toasts, removeToast } = useToastStore();

  return (
    <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          onClick={() => removeToast(toast.id)}
          className={`${typeStyles[toast.type] || typeStyles.info} text-white px-4 py-3 rounded-lg shadow-lg text-sm cursor-pointer min-w-[220px] animate-[fadeIn_0.2s_ease-in]`}
        >
          {toast.message}
        </div>
      ))}
    </div>
  );
};

export default ToastContainer;
