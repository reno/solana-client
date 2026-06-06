import { jsx as _jsx } from "react/jsx-runtime";
import { createContext, useContext, useState, useCallback } from 'react';
const NotificationContext = createContext(null);
export function NotificationProvider({ children }) {
    const [notifications, setNotifications] = useState([]);
    const dismiss = useCallback((id) => {
        setNotifications((prev) => prev.filter((n) => n.id !== id));
    }, []);
    const notify = useCallback((type, message) => {
        const id = crypto.randomUUID();
        setNotifications((prev) => [...prev, { id, type, message }]);
        setTimeout(() => dismiss(id), 5000);
    }, [dismiss]);
    return (_jsx(NotificationContext.Provider, { value: { notifications, notify, dismiss }, children: children }));
}
export function useNotification() {
    const ctx = useContext(NotificationContext);
    if (!ctx)
        throw new Error('useNotification must be used within NotificationProvider');
    return ctx;
}
