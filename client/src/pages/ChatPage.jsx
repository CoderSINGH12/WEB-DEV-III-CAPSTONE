import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { CheckCheck, MessageSquare, Send } from 'lucide-react';
import api, { extractErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { Avatar, Badge, EmptyState, ErrorBanner, LoadingState, PageHeader } from '../components/UI';

export const ChatPage = () => {
  const { conversationId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { socket, isUserOnline } = useSocket();

  const [conversations, setConversations] = useState([]);
  const [activeId, setActiveId] = useState(conversationId || '');
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState('');
  const [typingName, setTypingName] = useState('');
  const [loadingList, setLoadingList] = useState(true);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const [error, setError] = useState('');

  const messagesEndRef = useRef(null);
  const typingTimerRef = useRef(null);

  const loadConversations = async () => {
    setLoadingList(true);
    try {
      const res = await api.get('/messages/conversations');
      const list = res.data.data.conversations || [];
      setConversations(list);
      if (!conversationId && list.length > 0 && !activeId) {
        setActiveId(list[0]._id);
      }
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoadingList(false);
    }
  };

  useEffect(() => {
    loadConversations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (conversationId) setActiveId(conversationId);
  }, [conversationId]);

  useEffect(() => {
    if (!activeId) return;
    setLoadingMsgs(true);
    setError('');

    api
      .get(`/messages/${activeId}`)
      .then((res) => {
        setMessages(res.data.data.messages || []);
        setConversations((prev) =>
          prev.map((c) =>
            c._id === activeId
              ? { ...c, unreadCounts: { ...(c.unreadCounts || {}), [user._id]: 0 } }
              : c
          )
        );
      })
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setLoadingMsgs(false));

    if (socket) {
      socket.emit('join_conversation', activeId);
      socket.emit('mark_read', { conversationId: activeId });
    }

    return () => {
      if (socket) {
        socket.emit('leave_conversation', activeId);
      }
    };
  }, [activeId, socket, user._id]);

  useEffect(() => {
    if (!socket) return;

    const handleNewMessage = (msg) => {
      if (msg.conversation === activeId) {
        setMessages((prev) => {
          if (prev.some((m) => m._id === msg._id)) return prev;
          return [...prev, msg];
        });
        if (msg.sender?._id !== user._id) {
          socket.emit('mark_read', { conversationId: activeId });
        }
      }
      setConversations((prev) =>
        prev.map((c) =>
          c._id === msg.conversation
            ? {
                ...c,
                lastMessage: {
                  text: msg.content,
                  sender: msg.sender?._id,
                  sentAt: msg.createdAt,
                },
              }
            : c
        )
      );
    };

    const handleTypingStart = ({ conversationId: cid, userId, fullName }) => {
      if (cid === activeId && userId !== user._id) {
        setTypingName(fullName);
      }
    };

    const handleTypingStop = ({ conversationId: cid, userId }) => {
      if (cid === activeId && userId !== user._id) {
        setTypingName('');
      }
    };

    const handleRead = ({ conversationId: cid, readerId, readAt }) => {
      if (cid !== activeId || readerId === user._id) return;
      setMessages((prev) =>
        prev.map((m) => {
          const already = (m.readBy || []).some((r) => (r.user?._id || r.user) === readerId);
          if (already) return m;
          return { ...m, readBy: [...(m.readBy || []), { user: readerId, readAt }] };
        })
      );
    };

    socket.on('message:new', handleNewMessage);
    socket.on('typing:start', handleTypingStart);
    socket.on('typing:stop', handleTypingStop);
    socket.on('message:read', handleRead);

    return () => {
      socket.off('message:new', handleNewMessage);
      socket.off('typing:start', handleTypingStart);
      socket.off('typing:stop', handleTypingStop);
      socket.off('message:read', handleRead);
    };
  }, [socket, activeId, user._id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typingName]);

  const handleInputChange = (e) => {
    setDraft(e.target.value);
    if (!socket || !activeId) return;
    socket.emit('typing_start', { conversationId: activeId });
    clearTimeout(typingTimerRef.current);
    typingTimerRef.current = setTimeout(() => {
      socket.emit('typing_stop', { conversationId: activeId });
    }, 1200);
  };

  const handleSend = async (e) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text || !activeId) return;
    setDraft('');

    if (socket && socket.connected) {
      socket.emit('typing_stop', { conversationId: activeId });
      socket.emit('send_message', { conversationId: activeId, content: text }, (ack) => {
        if (!ack?.ok) {
          setError(ack?.error || 'Failed to send message.');
        }
      });
    } else {
      try {
        const res = await api.post('/messages', { conversationId: activeId, content: text });
        setMessages((prev) => [...prev, res.data.data.message]);
      } catch (err) {
        setError(extractErrorMessage(err));
      }
    }
  };

  const activeConv = conversations.find((c) => c._id === activeId);
  const partner = activeConv?.participants?.find((p) => p._id !== user._id);

  if (loadingList) return <LoadingState label="Loading conversations..." />;

  return (
    <div>
      <PageHeader
        title="Real-Time Messages"
        subtitle="Coordinate exchange sessions, share resources, and chat live with accepted partners."
      />

      <ErrorBanner message={error} />

      {conversations.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title="No active conversations yet"
          description="Conversations are unlocked automatically once an exchange request is accepted."
        />
      ) : (
        <div className="chat-layout">
          <div className="chat-sidebar">
            <div style={{ padding: 14, borderBottom: '1px solid var(--border-subtle)', fontWeight: 600, fontSize: '0.88rem' }}>
              Active Exchanges ({conversations.length})
            </div>
            {conversations.map((conv) => {
              const other = conv.participants.find((p) => p._id !== user._id);
              const unread = conv.unreadCounts?.[user._id] || 0;
              const selected = conv._id === activeId;
              return (
                <button
                  key={conv._id}
                  onClick={() => {
                    setActiveId(conv._id);
                    navigate(`/chat/${conv._id}`);
                  }}
                  style={{
                    width: '100%',
                    textAlign: 'left',
                    padding: '12px 14px',
                    background: selected ? 'var(--accent-violet-soft)' : 'transparent',
                    border: 'none',
                    borderBottom: '1px solid var(--border-subtle)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                  }}
                >
                  <Avatar
                    src={other?.avatar?.url}
                    name={other?.fullName}
                    size={38}
                    online={isUserOnline(other?._id)}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontWeight: 600, fontSize: '0.88rem' }}>{other?.fullName}</span>
                      {unread > 0 && <Badge variant="violet">{unread}</Badge>}
                    </div>
                    <div
                      style={{
                        fontSize: '0.76rem',
                        color: 'var(--text-muted)',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {conv.lastMessage?.text ||
                        `${conv.exchangeRequest?.offeredSkillTitle || ''} ↔ ${conv.exchangeRequest?.requestedSkillTitle || ''}`}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="chat-main">
            {activeConv ? (
              <>
                <div
                  style={{
                    padding: '12px 18px',
                    borderBottom: '1px solid var(--border-subtle)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <Avatar
                      src={partner?.avatar?.url}
                      name={partner?.fullName}
                      size={36}
                      online={isUserOnline(partner?._id)}
                    />
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>{partner?.fullName}</div>
                      <div style={{ fontSize: '0.75rem', color: isUserOnline(partner?._id) ? 'var(--success)' : 'var(--text-muted)' }}>
                        {isUserOnline(partner?._id) ? 'Online now' : 'Offline'}
                      </div>
                    </div>
                  </div>
                  {activeConv.exchangeRequest && (
                    <Badge variant="blue">
                      {activeConv.exchangeRequest.offeredSkillTitle} ↔{' '}
                      {activeConv.exchangeRequest.requestedSkillTitle}
                    </Badge>
                  )}
                </div>

                <div className="chat-messages">
                  {loadingMsgs ? (
                    <LoadingState label="Loading messages..." />
                  ) : messages.length === 0 ? (
                    <p style={{ color: 'var(--text-muted)', textAlign: 'center', marginTop: 40 }}>
                      Say hello to {partner?.fullName} to coordinate your skill swap!
                    </p>
                  ) : (
                    messages.map((m) => {
                      const isMine = (m.sender?._id || m.sender) === user._id;
                      const seenByPartner =
                        isMine &&
                        (m.readBy || []).some((r) => (r.user?._id || r.user) === partner?._id);

                      return (
                        <div key={m._id} className={`msg-bubble ${isMine ? 'msg-mine' : 'msg-theirs'}`}>
                          <div>{m.content}</div>
                          <div
                            style={{
                              display: 'flex',
                              justifyContent: 'flex-end',
                              alignItems: 'center',
                              gap: 4,
                              fontSize: '0.68rem',
                              opacity: 0.78,
                              marginTop: 4,
                            }}
                          >
                            <span>
                              {new Date(m.createdAt).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                            {isMine && <CheckCheck size={13} color={seenByPartner ? '#6ee7b7' : 'currentColor'} />}
                          </div>
                        </div>
                      );
                    })
                  )}
                  {typingName && (
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                      {typingName} is typing...
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>

                <form
                  onSubmit={handleSend}
                  style={{
                    padding: '12px 16px',
                    borderTop: '1px solid var(--border-subtle)',
                    display: 'flex',
                    gap: 10,
                  }}
                >
                  <input
                    className="input"
                    placeholder="Type a message..."
                    value={draft}
                    onChange={handleInputChange}
                  />
                  <button type="submit" className="btn btn-primary" disabled={!draft.trim()}>
                    <Send size={16} /> Send
                  </button>
                </form>
              </>
            ) : (
              <div style={{ padding: 40, color: 'var(--text-secondary)' }}>
                Select a conversation on the left to start chatting.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
