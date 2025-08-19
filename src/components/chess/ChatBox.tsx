import { animated, useSpring } from '@react-spring/web';
import React, { useState } from 'react';

interface ChatProps {
  messages: {
    sender: string;
    text: string;
    timestamp: number;
    isSystem?: boolean;
  }[];
  onSendMessage: (message: string) => void;
  isDisabled?: boolean;
}

const ChatBox: React.FC<ChatProps> = ({
  messages,
  onSendMessage,
  isDisabled = false,
}) => {
  const [message, setMessage] = useState('');

  // Animation cho tin nhắn mới
  const springProps = useSpring({
    from: { opacity: 0, transform: 'translateY(20px)' },
    to: { opacity: 1, transform: 'translateY(0)' },
    config: { tension: 280, friction: 20 },
  });

  // Xử lý khi gửi tin nhắn
  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();

    if (message.trim() && !isDisabled) {
      onSendMessage(message.trim());
      setMessage('');
    }
  };

  // Format thời gian
  const formatTime = (timestamp: number): string => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <animated.div
      style={springProps}
      className="bg-gray-800 bg-opacity-80 rounded-lg flex flex-col h-full"
    >
      <div className="px-4 py-3 border-b border-gray-700">
        <h3 className="text-white font-semibold">Chat</h3>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-3 custom-scrollbar">
        {messages.length === 0 ? (
          <div className="text-gray-400 text-center py-4">
            Chưa có tin nhắn nào.
          </div>
        ) : (
          messages.map((msg, index) => (
            <div
              key={index}
              className={`flex ${
                msg.isSystem ? 'justify-center' : 'items-start'
              }`}
            >
              {!msg.isSystem && (
                <div className="flex-shrink-0 mr-2">
                  <div className="w-8 h-8 rounded-full bg-purple-700 flex items-center justify-center text-white font-semibold">
                    {msg.sender.charAt(0).toUpperCase()}
                  </div>
                </div>
              )}

              <div
                className={`relative ${
                  msg.isSystem
                    ? 'bg-gray-700 text-gray-300 px-3 py-1 rounded text-sm inline-block'
                    : 'bg-gray-700 rounded-lg p-2 max-w-xs'
                }`}
              >
                {!msg.isSystem && (
                  <p className="text-blue-400 text-sm font-semibold">
                    {msg.sender}
                  </p>
                )}
                <p className="text-white">{msg.text}</p>
                {!msg.isSystem && (
                  <span className="text-xs text-gray-400 absolute bottom-1 right-2">
                    {formatTime(msg.timestamp)}
                  </span>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      <form
        onSubmit={handleSendMessage}
        className="p-2 border-t border-gray-700"
      >
        <div className="flex">
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            disabled={isDisabled}
            placeholder={
              isDisabled ? 'Chat bị vô hiệu hóa' : 'Nhập tin nhắn...'
            }
            className={`flex-1 bg-gray-700 text-white rounded-l-md px-3 py-2 focus:outline-none ${
              isDisabled ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          />
          <button
            type="submit"
            disabled={isDisabled || !message.trim()}
            className={`bg-blue-600 text-white px-4 rounded-r-md 
              ${
                isDisabled || !message.trim()
                  ? 'opacity-50 cursor-not-allowed'
                  : 'hover:bg-blue-700'
              }`}
          >
            Gửi
          </button>
        </div>
      </form>
    </animated.div>
  );
};

export default ChatBox;
