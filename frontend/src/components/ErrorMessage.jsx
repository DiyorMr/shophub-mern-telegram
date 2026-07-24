const ErrorMessage = ({ message = "Something went wrong" }) => {
  return (
    <div className="rounded-lg border border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950 px-4 py-3 text-sm text-red-700 dark:text-red-300">
      {message}
    </div>
  );
};

export default ErrorMessage;
