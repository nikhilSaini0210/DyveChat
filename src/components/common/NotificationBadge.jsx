const NotificationBadge = ({ notifCount = 0 }) => {
  if (notifCount <= 0) return null; // Hide badge if count is 0 or less

  return (
    <div className="absolute right-2 top-1/2 -translate-y-1/2 bg-purple-300 text-purple-900 font-semibold rounded-full px-2 py-0.5 text-xs">
      {notifCount}
    </div>
  );
};

export default NotificationBadge;
