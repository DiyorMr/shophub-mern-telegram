const LoadingSpinner = ({ label = "Loading..." }) => {
  return (
    <div className="flex flex-col items-center justify-center py-12 gap-3 text-gray-500 dark:text-gray-400">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent" />
      <p className="text-sm">{label}</p>
    </div>
  );
};

export default LoadingSpinner;
