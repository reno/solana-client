import { useNotification } from '@/context/NotificationContext'

export function NotificationToast() {
  const { notifications, dismiss } = useNotification()

  if (notifications.length === 0) {
    return null
  }

  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 sm:right-6 lg:right-8">
      {notifications.map((notification) => (
        <div
          key={notification.id}
          className={`flex items-center justify-between px-4 py-3 rounded-lg shadow-lg transition-all duration-300 transform translate-x-0 max-w-xs sm:max-w-sm ${
            notification.type === 'success'
              ? 'bg-green-500 text-white'
              : notification.type === 'error'
                ? 'bg-red-500 text-white'
                : 'bg-blue-500 text-white'
          }`}
          role="alert"
        >
          <div className="flex-1 mr-4 min-w-0">
            {notification.message}
          </div>
          <button
            onClick={() => dismiss(notification.id)}
            className="ml-2 text-white hover:text-gray-200 focus:outline-none flex-shrink-0"
            aria-label="Dismiss notification"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>
      ))}
    </div>
  )
}
