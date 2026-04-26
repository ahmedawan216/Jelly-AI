// src/components/layout/Sidebar.jsx
import { useEffect, useState } from "react";
import { MessageSquare, Plus, Trash2, ChevronLeft, ChevronRight, LogOut, User } from "lucide-react";
import { useChat } from "@/context/ChatContext";
import { useAuth } from "@/context/AuthContext";
import clsx from "clsx";

export default function Sidebar() {
  const { conversations, activeId, loadConversations, loadMessages, newConversation, removeConversation } = useChat();
  const { user, logOut } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  const handleNew = async () => {
    await newConversation();
  };

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    setDeletingId(id);
    await removeConversation(id);
    setDeletingId(null);
  };

  return (
    <aside
      className={clsx(
        "relative flex flex-col h-full bg-surface border-r border-border transition-all duration-300",
        collapsed ? "w-14" : "w-64"
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-4 border-b border-border">
        {!collapsed && (
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-amber rounded-sm flex items-center justify-center flex-shrink-0">
              <div className="w-2 h-2 bg-bg rounded-full" />
            </div>
            <span className="font-display text-xl tracking-widest text-text">Jelly</span>
          </div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1.5 rounded-md text-muted hover:text-text hover:bg-raised transition-colors ml-auto"
        >
          {collapsed ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
        </button>
      </div>

      {/* New chat button */}
      <div className="p-2">
        <button
          onClick={handleNew}
          className={clsx(
            "w-full flex items-center gap-2 px-3 py-2 rounded-lg border border-dashed border-border hover:border-amber/40 hover:bg-amber-glow text-text-secondary hover:text-amber transition-all text-sm font-body",
            collapsed && "justify-center px-0"
          )}
        >
          <Plus size={15} />
          {!collapsed && <span>New chat</span>}
        </button>
      </div>

      {/* Conversations list */}
      <div className="flex-1 overflow-y-auto px-2 py-1 space-y-0.5">
        {!collapsed && conversations.length === 0 && (
          <div className="text-center py-8 text-muted text-xs font-body">
            No conversations yet
          </div>
        )}

        {conversations.map((conv) => (
          <div
            key={conv.id}
            onClick={() => loadMessages(conv.id)}
            className={clsx(
              "group relative flex items-center gap-2 px-2 py-2 rounded-lg cursor-pointer transition-all",
              activeId === conv.id
                ? "bg-amber-glow border border-amber/20 text-amber"
                : "text-text-secondary hover:bg-raised hover:text-text",
              collapsed && "justify-center"
            )}
          >
            <MessageSquare size={14} className="flex-shrink-0" />

            {!collapsed && (
              <>
                <span className="flex-1 text-xs font-body truncate">
                  {conv.title || "Untitled"}
                </span>
                <button
                  onClick={(e) => handleDelete(e, conv.id)}
                  disabled={deletingId === conv.id}
                  className="opacity-0 group-hover:opacity-100 p-0.5 rounded text-muted hover:text-red-400 transition-all"
                >
                  <Trash2 size={12} />
                </button>
              </>
            )}
          </div>
        ))}
      </div>

      {/* User profile */}
      <div className="border-t border-border p-2">
        <div
          className={clsx(
            "flex items-center gap-2 px-2 py-2 rounded-lg",
            collapsed && "justify-center"
          )}
        >
          <div className="w-7 h-7 rounded-full bg-amber/20 border border-amber/30 flex items-center justify-center flex-shrink-0">
            {user?.photoURL ? (
              <img src={user.photoURL} alt="" className="w-full h-full rounded-full object-cover" />
            ) : (
              <User size={13} className="text-amber" />
            )}
          </div>
          {!collapsed && (
            <>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-body text-text truncate">
                  {user?.displayName || user?.email?.split("@")[0]}
                </p>
                <p className="text-[10px] text-muted truncate">{user?.email}</p>
              </div>
              <button
                onClick={logOut}
                className="p-1.5 rounded-md text-muted hover:text-red-400 hover:bg-raised transition-colors"
                title="Sign out"
              >
                <LogOut size={13} />
              </button>
            </>
          )}
        </div>
      </div>
    </aside>
  );
}
