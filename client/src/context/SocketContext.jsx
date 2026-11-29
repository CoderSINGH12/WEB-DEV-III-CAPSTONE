import { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';
import api from '../services/api';

const SocketContext = createContext(null);

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

export const SocketProvider = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  const [socket, setSocket] = useState(null);
  const [onlineUserIds, setOnlineUserIds] = useState([]);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [latestNotification, setLatestNotification] = useState(null);

  useEffect(() => {
    if (!isAuthenticated || !user) {
      if (socket) {
        socket.disconnect();
        setSocket(null);
      }
      setOnlineUserIds([]);
      setUnreadNotifications(0);
      return;
    }

    const token = localStorage.getItem('skillswap_token');
    if (!token) return;

    const newSocket = io(SOCKET_URL, {
      auth: { token },
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
    });

    newSocket.on('users:online', (ids) => {
      setOnlineUserIds(ids || []);
    });

    newSocket.on('notification:new', (notif) => {
      setLatestNotification(notif);
      setUnreadNotifications((prev) => prev + 1);
    });

    setSocket(newSocket);

    api
      .get('/notifications')
      .then((res) => {
        setUnreadNotifications(res.data.data.unreadCount || 0);
      })
      .catch(() => {});

    return () => {
      newSocket.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, user?._id]);

  const isUserOnline = (id) => onlineUserIds.includes(id);

  return (
    <SocketContext.Provider
      value={{
        socket,
        onlineUserIds,
        isUserOnline,
        unreadNotifications,
        setUnreadNotifications,
        latestNotification,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);
