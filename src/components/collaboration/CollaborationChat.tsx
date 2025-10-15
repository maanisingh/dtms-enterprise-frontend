/**
 * Multi-User Collaboration Chat
 * WebSocket-powered real-time collaboration for crisis response teams
 */

import React, { useState, useEffect, useRef } from 'react'
import { createWebSocketClient } from '../../lib/websocket/websocket-client'
import type { DTMSEvent } from '../../lib/websocket/redis-streams'

interface ChatMessage {
  id: string
  userId: string
  username: string
  role: 'analyst' | 'commander' | 'specialist' | 'observer'
  message: string
  timestamp: string
  type: 'message' | 'alert' | 'system' | 'command'
  attachments?: Array<{
    type: 'file' | 'link' | 'location' | 'report'
    name: string
    url: string
  }>
}

interface User {
  id: string
  username: string
  role: 'analyst' | 'commander' | 'specialist' | 'observer'
  status: 'online' | 'away' | 'busy'
  avatar?: string
}

interface CollaborationChatProps {
  currentUser: User
  crisisId: string
  height?: string
}

export const CollaborationChat: React.FC<CollaborationChatProps> = ({
  currentUser,
  crisisId,
  height = '600px'
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [inputMessage, setInputMessage] = useState('')
  const [onlineUsers, setOnlineUsers] = useState<User[]>([currentUser])
  const [connectionStatus, setConnectionStatus] = useState<'connecting' | 'connected' | 'disconnected'>('connecting')
  const [isTyping, setIsTyping] = useState<Record<string, boolean>>({})

  const messagesEndRef = useRef<HTMLDivElement>(null)
  const wsClientRef = useRef(createWebSocketClient())

  useEffect(() => {
    const wsClient = wsClientRef.current

    // Connect to WebSocket
    wsClient.connect()

    // Status handler
    wsClient.onStatus(status => {
      setConnectionStatus(status)
    })

    // Message handler
    wsClient.onAll((event: DTMSEvent) => {
      if (event.type === 'user.action' && event.data.action === 'chat_message') {
        const chatMsg: ChatMessage = {
          id: event.id,
          userId: event.data.userId,
          username: event.data.username,
          role: event.data.role,
          message: event.data.message,
          timestamp: event.timestamp,
          type: event.data.messageType || 'message',
          attachments: event.data.attachments
        }
        setMessages(prev => [...prev, chatMsg])
      }

      if (event.type === 'user.action' && event.data.action === 'user_joined') {
        const user: User = event.data.user
        setOnlineUsers(prev => [...prev.filter(u => u.id !== user.id), user])
        addSystemMessage(`${user.username} joined the crisis response team`)
      }

      if (event.type === 'user.action' && event.data.action === 'user_left') {
        setOnlineUsers(prev => prev.filter(u => u.id !== event.data.userId))
        addSystemMessage(`${event.data.username} left the crisis response team`)
      }

      if (event.type === 'user.action' && event.data.action === 'typing') {
        setIsTyping(prev => ({ ...prev, [event.data.userId]: true }))
        setTimeout(() => {
          setIsTyping(prev => ({ ...prev, [event.data.userId]: false }))
        }, 3000)
      }
    })

    // Announce user joined
    wsClient.send({
      type: 'user.action',
      action: 'user_joined',
      crisisId,
      user: currentUser
    })

    // Cleanup
    return () => {
      wsClient.send({
        type: 'user.action',
        action: 'user_left',
        crisisId,
        userId: currentUser.id,
        username: currentUser.username
      })
      wsClient.disconnect()
    }
  }, [crisisId, currentUser])

  useEffect(() => {
    // Auto-scroll to bottom
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const addSystemMessage = (text: string) => {
    const msg: ChatMessage = {
      id: `system-${Date.now()}`,
      userId: 'system',
      username: 'System',
      role: 'observer',
      message: text,
      timestamp: new Date().toISOString(),
      type: 'system'
    }
    setMessages(prev => [...prev, msg])
  }

  const sendMessage = () => {
    if (!inputMessage.trim()) return

    const wsClient = wsClientRef.current

    wsClient.send({
      type: 'user.action',
      action: 'chat_message',
      crisisId,
      userId: currentUser.id,
      username: currentUser.username,
      role: currentUser.role,
      message: inputMessage,
      messageType: inputMessage.startsWith('/alert') ? 'alert' : 'message',
      timestamp: new Date().toISOString()
    })

    setInputMessage('')
  }

  const sendTypingIndicator = () => {
    const wsClient = wsClientRef.current
    wsClient.send({
      type: 'user.action',
      action: 'typing',
      crisisId,
      userId: currentUser.id,
      username: currentUser.username
    })
  }

  const sendCommandMessage = (command: string) => {
    const wsClient = wsClientRef.current

    wsClient.send({
      type: 'user.action',
      action: 'chat_message',
      crisisId,
      userId: currentUser.id,
      username: currentUser.username,
      role: currentUser.role,
      message: command,
      messageType: 'command',
      timestamp: new Date().toISOString()
    })

    const msg: ChatMessage = {
      id: `cmd-${Date.now()}`,
      userId: currentUser.id,
      username: currentUser.username,
      role: currentUser.role,
      message: command,
      timestamp: new Date().toISOString(),
      type: 'command'
    }
    setMessages(prev => [...prev, msg])
  }

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'commander':
        return '#dc2626'
      case 'analyst':
        return '#3b82f6'
      case 'specialist':
        return '#10b981'
      default:
        return '#64748b'
    }
  }

  const getMessageTypeStyle = (type: string) => {
    switch (type) {
      case 'alert':
        return { background: '#fee2e2', borderLeft: '4px solid #dc2626' }
      case 'command':
        return { background: '#dbeafe', borderLeft: '4px solid #3b82f6' }
      case 'system':
        return { background: '#f3f4f6', fontStyle: 'italic', textAlign: 'center' as const }
      default:
        return {}
    }
  }

  return (
    <div className="collaboration-chat" style={{ height }}>
      {/* Header */}
      <div className="chat-header">
        <div className="header-left">
          <h3>Crisis Response Team Chat</h3>
          <span className={`status-indicator ${connectionStatus}`}>
            {connectionStatus === 'connected' ? '● Connected' : '○ Connecting...'}
          </span>
        </div>
        <div className="header-right">
          <span className="user-count">{onlineUsers.length} online</span>
        </div>
      </div>

      <div className="chat-body">
        {/* Sidebar - Online Users */}
        <div className="chat-sidebar">
          <h4>Team Members ({onlineUsers.length})</h4>
          <div className="users-list">
            {onlineUsers.map(user => (
              <div key={user.id} className="user-item">
                <div
                  className="user-avatar"
                  style={{ background: getRoleColor(user.role) }}
                >
                  {user.username.charAt(0).toUpperCase()}
                </div>
                <div className="user-info">
                  <div className="user-name">{user.username}</div>
                  <div className="user-role">{user.role}</div>
                </div>
                <div className={`user-status ${user.status}`} />
              </div>
            ))}
          </div>

          {/* Quick Commands */}
          <div className="quick-commands">
            <h4>Quick Commands</h4>
            <button onClick={() => sendCommandMessage('/deploy Army')}>
              Deploy Army
            </button>
            <button onClick={() => sendCommandMessage('/evacuate 10km radius')}>
              Order Evacuation
            </button>
            <button onClick={() => sendCommandMessage('/cobra meeting now')}>
              Convene COBRA
            </button>
          </div>
        </div>

        {/* Main Chat */}
        <div className="chat-main">
          <div className="messages-container">
            {messages.map(msg => (
              <div
                key={msg.id}
                className={`message ${msg.type} ${msg.userId === currentUser.id ? 'own' : ''}`}
                style={getMessageTypeStyle(msg.type)}
              >
                {msg.type !== 'system' && (
                  <div className="message-header">
                    <span
                      className="message-author"
                      style={{ color: getRoleColor(msg.role) }}
                    >
                      {msg.username}
                    </span>
                    <span className="message-role">[{msg.role}]</span>
                    <span className="message-time">
                      {new Date(msg.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                )}
                <div className="message-content">{msg.message}</div>
                {msg.attachments && msg.attachments.length > 0 && (
                  <div className="message-attachments">
                    {msg.attachments.map((attachment, idx) => (
                      <div key={idx} className="attachment">
                        📎 {attachment.name}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {/* Typing indicators */}
            {Object.entries(isTyping).map(([userId, typing]) =>
              typing && userId !== currentUser.id ? (
                <div key={userId} className="typing-indicator">
                  {onlineUsers.find(u => u.id === userId)?.username} is typing...
                </div>
              ) : null
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="chat-input">
            <input
              type="text"
              value={inputMessage}
              onChange={e => {
                setInputMessage(e.target.value)
                sendTypingIndicator()
              }}
              onKeyPress={e => {
                if (e.key === 'Enter') sendMessage()
              }}
              placeholder="Type a message... (use /alert for alerts, /cmd for commands)"
              disabled={connectionStatus !== 'connected'}
            />
            <button
              onClick={sendMessage}
              disabled={!inputMessage.trim() || connectionStatus !== 'connected'}
            >
              Send
            </button>
          </div>
        </div>
      </div>

      <style jsx>{`
        .collaboration-chat {
          display: flex;
          flex-direction: column;
          background: white;
          border: 1px solid #e5e7eb;
          border-radius: 8px;
          overflow: hidden;
        }

        .chat-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 16px;
          background: #1e293b;
          color: white;
        }

        .header-left {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .chat-header h3 {
          margin: 0;
          font-size: 16px;
          font-weight: 600;
        }

        .status-indicator {
          font-size: 12px;
          padding: 4px 8px;
          border-radius: 4px;
        }

        .status-indicator.connected {
          background: #065f46;
        }

        .status-indicator.connecting {
          background: #92400e;
        }

        .user-count {
          font-size: 14px;
        }

        .chat-body {
          display: flex;
          flex: 1;
          overflow: hidden;
        }

        .chat-sidebar {
          width: 250px;
          background: #f9fafb;
          border-right: 1px solid #e5e7eb;
          padding: 16px;
          overflow-y: auto;
        }

        .chat-sidebar h4 {
          margin: 0 0 12px 0;
          font-size: 13px;
          font-weight: 600;
          color: #374151;
        }

        .users-list {
          margin-bottom: 24px;
        }

        .user-item {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 8px;
          margin-bottom: 8px;
          background: white;
          border-radius: 6px;
        }

        .user-avatar {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-weight: 600;
          font-size: 14px;
        }

        .user-info {
          flex: 1;
        }

        .user-name {
          font-size: 13px;
          font-weight: 600;
          color: #111827;
        }

        .user-role {
          font-size: 11px;
          color: #6b7280;
        }

        .user-status {
          width: 8px;
          height: 8px;
          border-radius: 50%;
        }

        .user-status.online {
          background: #10b981;
        }

        .user-status.away {
          background: #f59e0b;
        }

        .user-status.busy {
          background: #ef4444;
        }

        .quick-commands {
          margin-top: 16px;
        }

        .quick-commands button {
          width: 100%;
          padding: 8px 12px;
          margin-bottom: 6px;
          background: #3b82f6;
          color: white;
          border: none;
          border-radius: 4px;
          cursor: pointer;
          font-size: 12px;
          text-align: left;
        }

        .quick-commands button:hover {
          background: #2563eb;
        }

        .chat-main {
          flex: 1;
          display: flex;
          flex-direction: column;
        }

        .messages-container {
          flex: 1;
          overflow-y: auto;
          padding: 16px;
        }

        .message {
          margin-bottom: 16px;
          padding: 12px;
          border-radius: 8px;
          background: #f9fafb;
        }

        .message.own {
          background: #dbeafe;
        }

        .message-header {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 6px;
        }

        .message-author {
          font-weight: 600;
          font-size: 13px;
        }

        .message-role {
          font-size: 11px;
          color: #6b7280;
        }

        .message-time {
          font-size: 11px;
          color: #9ca3af;
          margin-left: auto;
        }

        .message-content {
          font-size: 14px;
          color: #374151;
          line-height: 1.5;
        }

        .message.system .message-content {
          color: #6b7280;
        }

        .message-attachments {
          margin-top: 8px;
          display: flex;
          gap: 8px;
        }

        .attachment {
          padding: 6px 10px;
          background: white;
          border: 1px solid #e5e7eb;
          border-radius: 4px;
          font-size: 12px;
        }

        .typing-indicator {
          font-size: 12px;
          color: #6b7280;
          font-style: italic;
          padding: 8px;
        }

        .chat-input {
          display: flex;
          gap: 8px;
          padding: 16px;
          border-top: 1px solid #e5e7eb;
          background: white;
        }

        .chat-input input {
          flex: 1;
          padding: 10px 14px;
          border: 1px solid #d1d5db;
          border-radius: 6px;
          font-size: 14px;
        }

        .chat-input input:focus {
          outline: none;
          border-color: #3b82f6;
        }

        .chat-input button {
          padding: 10px 20px;
          background: #3b82f6;
          color: white;
          border: none;
          border-radius: 6px;
          cursor: pointer;
          font-weight: 600;
          font-size: 14px;
        }

        .chat-input button:hover:not(:disabled) {
          background: #2563eb;
        }

        .chat-input button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
      `}</style>
    </div>
  )
}
