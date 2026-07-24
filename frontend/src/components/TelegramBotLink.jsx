const TelegramBotLink = () => {
  const username = import.meta.env.VITE_TELEGRAM_BOT_USERNAME;

  if (!username) return null;

  return (
    <a
      href={`https://t.me/${username}`}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-2 text-sm font-medium text-sky-600 dark:text-sky-400 hover:underline"
    >
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8-1.55 7.3c-.12.53-.43.66-.86.41l-2.38-1.76-1.15 1.1c-.13.13-.24.24-.48.24l.17-2.43 4.4-3.98c.19-.17-.04-.27-.3-.1l-5.44 3.42-2.34-.73c-.51-.16-.52-.51.11-.75l9.14-3.52c.42-.16.79.1.66.8z" />
      </svg>
      Chat with our Telegram bot
    </a>
  );
};

export default TelegramBotLink;
