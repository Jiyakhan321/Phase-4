import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, CheckCircle2, PlusCircle, Pencil, Trash2 } from 'lucide-react';

const ChatInterface = ({ messages = [], onSendMessage, isLoading = false }) => {
  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef(null);
  const messagesContainerRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSendMessage = async () => {
    if (!inputValue.trim() || isLoading) return;

    try {
      await onSendMessage(inputValue);
      setInputValue('');
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Function to determine if a message is a task action
  const isTaskActionMessage = (content) => {
    return content.toLowerCase().includes('task') && 
           (content.toLowerCase().includes('added') || 
            content.toLowerCase().includes('created') || 
            content.toLowerCase().includes('updated') || 
            content.toLowerCase().includes('deleted') ||
            content.toLowerCase().includes('removed'));
  };

  // Function to format timestamp
  const formatTime = (date) => {
    if (!date) return '';
    return new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  // Function to extract task title from message
  const extractTaskTitle = (content) => {
    const match = content.match(/[""']([^""']+)[""']/);
    return match ? match[1] : content;
  };

  // Function to determine task action
  const getTaskAction = (content) => {
    if (content.toLowerCase().includes('added') || content.toLowerCase().includes('created')) {
      return 'added';
    } else if (content.toLowerCase().includes('updated')) {
      return 'updated';
    } else if (content.toLowerCase().includes('deleted') || content.toLowerCase().includes('removed')) {
      return 'deleted';
    }
    return 'unknown';
  };

  // Function to get task action icon
  const getTaskActionIcon = (action) => {
    switch(action) {
      case 'added':
        return <PlusCircle className="w-4 h-4 text-green-500" />;
      case 'updated':
        return <Pencil className="w-4 h-4 text-blue-500" />;
      case 'deleted':
        return <Trash2 className="w-4 h-4 text-red-500" />;
      default:
        return <CheckCircle2 className="w-4 h-4 text-gray-500" />;
    }
  };

  // Function to render message content with bold task titles
  const renderMessageContent = (content) => {
    if (isTaskActionMessage(content)) {
      const taskTitle = extractTaskTitle(content);
      const beforeTask = content.split(taskTitle)[0];
      const afterTask = content.split(taskTitle)[1];
      
      return (
        <span>
          {beforeTask}
          <strong>{taskTitle}</strong>
          {afterTask}
        </span>
      );
    }
    return content;
  };

  // Function to render message bubbles
  const renderMessageBubble = (message, index) => {
    const isUser = message.sender === 'user';
    const isTaskAction = isTaskActionMessage(message.content);
    
    if (isTaskAction) {
      const action = getTaskAction(message.content);
      return (
        <div 
          key={message.id || index} 
          className="flex justify-center my-2 animate-fadeIn"
        >
          <div className="bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-900/30 dark:to-purple-900/30 border border-indigo-100 dark:border-indigo-800/50 rounded-xl px-4 py-3 max-w-md w-full">
            <div className="flex items-start space-x-2">
              <div className="pt-0.5">
                {getTaskActionIcon(action)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-700 dark:text-gray-300">
                  {renderMessageContent(message.content)}
                </p>
              </div>
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400 mt-1 text-right">
              {formatTime(message.timestamp)}
            </div>
          </div>
        </div>
      );
    }

    return (
      <div 
        key={message.id || index} 
        className={`flex mb-4 animate-fadeIn ${isUser ? 'justify-end' : 'justify-start'}`}
      >
        <div className={`flex max-w-[85%] ${isUser ? 'flex-row-reverse' : ''}`}>
          {!isUser && (
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xs mr-2 mt-1">
              <Bot className="w-4 h-4" />
            </div>
          )}
          <div
            className={`px-4 py-3 rounded-2xl ${
              isUser
                ? 'bg-gradient-to-r from-red-500 to-red-600 text-white rounded-br-md'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-bl-md'
            } ${isUser ? 'ml-2' : 'mr-2'}`}
          >
            <div className="whitespace-pre-wrap break-words">
              {renderMessageContent(message.content)}
            </div>
            <div className={`text-xs mt-1 ${isUser ? 'text-red-100' : 'text-gray-500 dark:text-gray-400'} text-right`}>
              {formatTime(message.timestamp)}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full bg-gray-50 dark:bg-gray-900">
      <div 
        ref={messagesContainerRef}
        className="flex-1 overflow-y-auto p-4 space-y-4 bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800"
      >
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center px-4">
            <div className="mb-6 p-4 bg-gradient-to-r from-red-500 to-red-600 rounded-full w-fit">
              <Bot className="w-12 h-12 text-white" />
            </div>
            <h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">Welcome to TodoPro AI</h3>
            <p className="text-gray-600 dark:text-gray-300 mb-6 max-w-md">
              👋 Hi! I can help you manage your tasks. Try saying: Add a task to buy groceries
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-w-lg w-full">
              <div className="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
                <p className="text-sm text-gray-600 dark:text-gray-300">Add a task</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">"Add buy milk"</p>
              </div>
              <div className="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
                <p className="text-sm text-gray-600 dark:text-gray-300">Update a task</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">"Mark groceries as done"</p>
              </div>
              <div className="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
                <p className="text-sm text-gray-600 dark:text-gray-300">Delete a task</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">"Remove expired items"</p>
              </div>
              <div className="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
                <p className="text-sm text-gray-600 dark:text-gray-300">Show tasks</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">"What's on my list?"</p>
              </div>
            </div>
          </div>
        ) : (
          <>
            {messages.map((message, index) => renderMessageBubble(message, index))}
            {isLoading && (
              <div className="flex mb-4 animate-pulse">
                <div className="flex">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xs mr-2 mt-1">
                    <Bot className="w-4 h-4" />
                  </div>
                  <div className="bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 px-4 py-3 rounded-2xl rounded-bl-md mr-2">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
        <div ref={messagesEndRef} />
      </div>
      
      <div className="border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4">
        <div className="flex items-end space-x-2">
          <div className="relative flex-1">
            <textarea
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type a message like: Add buy milk..."
              className="w-full border border-gray-300 dark:border-gray-600 rounded-2xl pl-4 pr-12 py-3 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white resize-none max-h-32"
              rows="1"
              disabled={isLoading}
            />
            <button
              onClick={handleSendMessage}
              disabled={isLoading || !inputValue.trim()}
              className={`absolute right-2 bottom-2 p-1.5 rounded-full ${
                isLoading || !inputValue.trim()
                  ? 'text-gray-400 dark:text-gray-500'
                  : 'bg-gradient-to-r from-red-500 to-red-600 text-white hover:from-red-600 hover:to-red-700'
              } transition-all duration-200 disabled:cursor-not-allowed`}
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 text-center">
          TodoPro AI can create, update, and manage your tasks
        </p>
      </div>
    </div>
  );
};

export default ChatInterface;