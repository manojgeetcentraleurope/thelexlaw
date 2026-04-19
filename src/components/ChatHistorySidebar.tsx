import { useEffect, useState } from 'react';
import { MessageSquare, Trash2, Pencil, Check, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  listChatSessions,
  renameChatSession,
  deleteChatSession,
  type ChatSessionRow,
} from '@/lib/chatHistory';
import { useToast } from '@/hooks/use-toast';

interface ChatHistorySidebarProps {
  activeSessionId: string | null;
  onSelectSession: (sessionId: string) => void;
  refreshKey: number;
}

export const ChatHistorySidebar = ({
  activeSessionId,
  onSelectSession,
  refreshKey,
}: ChatHistorySidebarProps) => {
  const [sessions, setSessions] = useState<ChatSessionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');
  const { toast } = useToast();

  const reload = async () => {
    setLoading(true);
    const rows = await listChatSessions();
    setSessions(rows);
    setLoading(false);
  };

  useEffect(() => {
    reload();
  }, [refreshKey]);

  const handleRename = async (id: string) => {
    if (!editValue.trim()) return;
    const ok = await renameChatSession(id, editValue.trim());
    if (ok) {
      setSessions(s => s.map(x => x.id === id ? { ...x, title: editValue.trim() } : x));
      setEditingId(null);
    } else {
      toast({ title: 'Rename failed', variant: 'destructive' });
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this chat?')) return;
    const ok = await deleteChatSession(id);
    if (ok) {
      setSessions(s => s.filter(x => x.id !== id));
      if (id === activeSessionId) onSelectSession('');
    } else {
      toast({ title: 'Delete failed', variant: 'destructive' });
    }
  };

  if (loading) {
    return <p className="text-xs text-muted-foreground px-2 py-1">Loading…</p>;
  }
  if (sessions.length === 0) {
    return <p className="text-xs text-muted-foreground px-2 py-1">No past chats yet.</p>;
  }

  return (
    <div className="space-y-0.5">
      {sessions.map(s => {
        const isActive = s.id === activeSessionId;
        const isEditing = editingId === s.id;
        return (
          <div
            key={s.id}
            className={`group flex items-center gap-1 px-2 py-1.5 rounded-md text-xs transition-colors ${
              isActive ? 'bg-muted text-foreground' : 'hover:bg-muted/60 text-muted-foreground'
            }`}
          >
            <MessageSquare className="w-3 h-3 shrink-0" />
            {isEditing ? (
              <>
                <input
                  autoFocus
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleRename(s.id);
                    if (e.key === 'Escape') setEditingId(null);
                  }}
                  className="flex-1 bg-transparent outline-none border-b border-border px-0 py-0 text-xs"
                />
                <button onClick={() => handleRename(s.id)} className="p-0.5 hover:text-primary">
                  <Check className="w-3 h-3" />
                </button>
                <button onClick={() => setEditingId(null)} className="p-0.5 hover:text-destructive">
                  <X className="w-3 h-3" />
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => onSelectSession(s.id)}
                  className="flex-1 text-left truncate hover:text-foreground"
                  title={s.title}
                >
                  {s.title}
                </button>
                <button
                  onClick={() => { setEditingId(s.id); setEditValue(s.title); }}
                  className="opacity-0 group-hover:opacity-100 p-0.5 hover:text-primary transition-opacity"
                  aria-label="Rename"
                >
                  <Pencil className="w-3 h-3" />
                </button>
                <button
                  onClick={() => handleDelete(s.id)}
                  className="opacity-0 group-hover:opacity-100 p-0.5 hover:text-destructive transition-opacity"
                  aria-label="Delete"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </>
            )}
          </div>
        );
      })}
    </div>
  );
};
