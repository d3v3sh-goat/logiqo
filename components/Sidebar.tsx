
import React from 'react';
import { Plus, MessageSquare, LogOut, Settings, Trash2 } from 'lucide-react';
import { ChatThread } from '../types';

interface SidebarProps {
  threads: ChatThread[];
  activeThreadId: string | null;
  onNewChat: () => void;
  onSelectThread: (id: string) => void;
  onDeleteThread: (id: string) => void;
  onLogout: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  threads, 
  activeThreadId, 
  onNewChat, 
  onSelectThread, 
  onDeleteThread,
  onLogout 
}) => {
  return (
    <div className="w-64 flex flex-col h-full bg-[#171717] text-white border-r border-[#2f2f2f] transition-all">
      <div className="p-4">
        <button 
          onClick={onNewChat}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg border border-[#3f3f3f] hover:bg-[#2f2f2f] transition-colors text-sm font-medium"
        >
          <Plus size={18} />
          New Chat
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-2 space-y-1">
        {threads.length === 0 ? (
          <div className="text-[#666] text-xs px-4 py-8 text-center italic">
            No conversations yet
          </div>
        ) : (
          threads.sort((a, b) => b.updatedAt - a.updatedAt).map((thread) => (
            <div 
              key={thread.id}
              className={`group flex items-center gap-3 px-3 py-2 rounded-lg cursor-pointer transition-colors ${
                activeThreadId === thread.id ? 'bg-[#2f2f2f]' : 'hover:bg-[#212121]'
              }`}
              onClick={() => onSelectThread(thread.id)}
            >
              <MessageSquare size={16} className="text-[#999] shrink-0" />
              <span className="text-sm truncate flex-1">{thread.title}</span>
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  onDeleteThread(thread.id);
                }}
                className="opacity-0 group-hover:opacity-100 hover:text-red-400 transition-opacity p-1"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))
        )}
      </div>

      <div className="p-4 border-t border-[#2f2f2f] space-y-2">
        <button className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-[#2f2f2f] transition-colors text-sm text-[#ccc]">
          <Settings size={18} />
          Settings
        </button>
        <button 
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-[#2f2f2f] transition-colors text-sm text-red-400"
        >
          <LogOut size={18} />
          Sign out
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
