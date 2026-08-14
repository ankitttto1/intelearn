import React, { useState, useMemo } from 'react';
import { 
  Plus, 
  Search, 
  Pin, 
  PinOff, 
  MessageSquare, 
  Trash2, 
  Edit2, 
  MoreHorizontal, 
  PanelLeftClose, 
  PanelLeft, 
  X,
  Sparkles
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { isToday, isYesterday, subDays, isAfter } from 'date-fns';

export interface ConversationItem {
  id: string;
  title: string;
  is_pinned?: boolean;
  last_message?: string;
  created_at: string | Date;
  updated_at?: string | Date;
}

interface ChatSidebarProps {
  conversations: ConversationItem[];
  activeConversationId: string | null;
  onSelectConversation: (id: string) => void;
  onNewChat: () => void;
  onPinConversation: (id: string, isPinned: boolean) => void;
  onRenameConversation: (id: string, newTitle: string) => void;
  onDeleteConversation: (id: string) => void;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
  className?: string;
}

export const ChatSidebar: React.FC<ChatSidebarProps> = ({
  conversations,
  activeConversationId,
  onSelectConversation,
  onNewChat,
  onPinConversation,
  onRenameConversation,
  onDeleteConversation,
  isCollapsed = false,
  onToggleCollapse,
  className
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [renameTarget, setRenameTarget] = useState<{ id: string; title: string } | null>(null);
  const [newTitleInput, setNewTitleInput] = useState('');

  // Filter conversations by search query
  const filteredConversations = useMemo(() => {
    if (!searchQuery.trim()) return conversations;
    const query = searchQuery.toLowerCase().trim();
    return conversations.filter(c => 
      c.title.toLowerCase().includes(query) ||
      (c.last_message && c.last_message.toLowerCase().includes(query))
    );
  }, [conversations, searchQuery]);

  // Separate pinned and history conversations
  const pinnedConversations = useMemo(() => {
    return filteredConversations.filter(c => c.is_pinned);
  }, [filteredConversations]);

  const historyConversations = useMemo(() => {
    return filteredConversations.filter(c => !c.is_pinned);
  }, [filteredConversations]);

  // Group history by date
  const groupedHistory = useMemo(() => {
    const today: ConversationItem[] = [];
    const yesterday: ConversationItem[] = [];
    const previous7Days: ConversationItem[] = [];
    const previous30Days: ConversationItem[] = [];
    const older: ConversationItem[] = [];

    const now = new Date();
    const sevenDaysAgo = subDays(now, 7);
    const thirtyDaysAgo = subDays(now, 30);

    historyConversations.forEach((item) => {
      const date = new Date(item.created_at);
      if (isToday(date)) {
        today.push(item);
      } else if (isYesterday(date)) {
        yesterday.push(item);
      } else if (isAfter(date, sevenDaysAgo)) {
        previous7Days.push(item);
      } else if (isAfter(date, thirtyDaysAgo)) {
        previous30Days.push(item);
      } else {
        older.push(item);
      }
    });

    return [
      { label: 'Today', items: today },
      { label: 'Yesterday', items: yesterday },
      { label: 'Previous 7 Days', items: previous7Days },
      { label: 'Previous 30 Days', items: previous30Days },
      { label: 'Older', items: older },
    ].filter(group => group.items.length > 0);
  }, [historyConversations]);

  const handleStartRename = (id: string, currentTitle: string) => {
    setRenameTarget({ id, title: currentTitle });
    setNewTitleInput(currentTitle);
  };

  const handleSaveRename = () => {
    if (renameTarget && newTitleInput.trim()) {
      onRenameConversation(renameTarget.id, newTitleInput.trim());
      setRenameTarget(null);
    }
  };

  const handleConfirmDelete = () => {
    if (deleteTargetId) {
      onDeleteConversation(deleteTargetId);
      setDeleteTargetId(null);
    }
  };

  if (isCollapsed) {
    return (
      <div className={cn("w-16 h-full border-r border-border bg-card/60 backdrop-blur-md flex flex-col items-center py-4 gap-4 transition-all duration-200 z-30 flex-shrink-0", className)}>
        <Button
          variant="ghost"
          size="icon"
          onClick={onToggleCollapse}
          className="h-10 w-10 text-muted-foreground hover:text-foreground"
          title="Expand sidebar"
        >
          <PanelLeft className="w-5 h-5" />
        </Button>

        <Button
          variant="default"
          size="icon"
          onClick={onNewChat}
          className="h-10 w-10 rounded-xl bg-primary text-primary-foreground shadow-md hover:scale-105 transition-transform"
          title="New Chat"
        >
          <Plus className="w-5 h-5" />
        </Button>

        <div className="w-8 h-px bg-border my-2" />

        <div className="flex-1 overflow-y-auto w-full flex flex-col items-center gap-2 px-2">
          {conversations.slice(0, 8).map((c) => (
            <Button
              key={c.id}
              variant={c.id === activeConversationId ? "secondary" : "ghost"}
              size="icon"
              onClick={() => onSelectConversation(c.id)}
              className={cn(
                "h-9 w-9 rounded-lg relative transition-all",
                c.id === activeConversationId && "bg-accent text-accent-foreground font-semibold"
              )}
              title={c.title}
            >
              {c.is_pinned ? <Pin className="w-4 h-4 text-amber-500" /> : <MessageSquare className="w-4 h-4" />}
            </Button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <aside className={cn(
      "w-72 h-full border-r border-border bg-card/50 backdrop-blur-xl flex flex-col transition-all duration-200 z-30 select-none flex-shrink-0",
      className
    )}>
      {/* Top Header */}
      <div className="p-3.5 border-b border-border/50 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 bg-primary/10 rounded-lg flex items-center justify-center text-primary">
            <Sparkles className="w-4 h-4" />
          </div>
          <span className="font-semibold text-sm truncate">Study Assistant</span>
        </div>
        
        {onToggleCollapse && (
          <Button
            variant="ghost"
            size="icon"
            onClick={onToggleCollapse}
            className="h-8 w-8 text-muted-foreground hover:text-foreground"
            title="Close sidebar"
          >
            <PanelLeftClose className="w-4 h-4" />
          </Button>
        )}
      </div>

      {/* New Chat Button */}
      <div className="p-3">
        <Button
          onClick={onNewChat}
          className="w-full h-10 bg-primary hover:bg-primary/90 text-primary-foreground font-medium rounded-xl flex items-center justify-start gap-2.5 px-3.5 shadow-sm transition-all hover:shadow-md"
        >
          <Plus className="w-4 h-4" />
          <span className="text-sm font-semibold">+ New Chat</span>
        </Button>
      </div>

      {/* Search Input */}
      <div className="px-3 pb-2">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="🔍 Search conversations..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 pr-8 h-9 text-xs bg-background/60 border-border/60 rounded-lg focus-visible:ring-1"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Conversations List */}
      <div className="flex-1 overflow-y-auto px-2 py-1 space-y-4 text-xs">
        {filteredConversations.length === 0 ? (
          <div className="py-8 text-center text-muted-foreground px-4">
            <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-40" />
            <p className="font-medium text-xs">No conversations found</p>
            {searchQuery ? (
              <p className="text-[11px] mt-1 opacity-70">Try a different search term</p>
            ) : (
              <p className="text-[11px] mt-1 opacity-70">Start a new study session above</p>
            )}
          </div>
        ) : (
          <>
            {/* Pinned Conversations */}
            {pinnedConversations.length > 0 && (
              <div>
                <div className="px-2 py-1 flex items-center gap-1.5 text-[11px] font-semibold text-amber-500/90 tracking-wide uppercase">
                  <Pin className="w-3 h-3 fill-amber-500/20" />
                  <span>Pinned</span>
                </div>
                <div className="space-y-0.5 mt-0.5">
                  {pinnedConversations.map((item) => (
                    <ConversationRow
                      key={item.id}
                      item={item}
                      isActive={item.id === activeConversationId}
                      onSelect={() => onSelectConversation(item.id)}
                      onPinToggle={() => onPinConversation(item.id, !item.is_pinned)}
                      onRename={() => handleStartRename(item.id, item.title)}
                      onDelete={() => setDeleteTargetId(item.id)}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* History Groups */}
            {groupedHistory.map((group) => (
              <div key={group.label}>
                <div className="px-2 py-1 text-[11px] font-semibold text-muted-foreground/80 tracking-wide uppercase">
                  {group.label}
                </div>
                <div className="space-y-0.5 mt-0.5">
                  {group.items.map((item) => (
                    <ConversationRow
                      key={item.id}
                      item={item}
                      isActive={item.id === activeConversationId}
                      onSelect={() => onSelectConversation(item.id)}
                      onPinToggle={() => onPinConversation(item.id, !item.is_pinned)}
                      onRename={() => handleStartRename(item.id, item.title)}
                      onDelete={() => setDeleteTargetId(item.id)}
                    />
                  ))}
                </div>
              </div>
            ))}
          </>
        )}
      </div>

      {/* Rename Dialog */}
      <Dialog open={!!renameTarget} onOpenChange={(open) => !open && setRenameTarget(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base">Rename Conversation</DialogTitle>
          </DialogHeader>
          <div className="py-2">
            <Input
              value={newTitleInput}
              onChange={(e) => setNewTitleInput(e.target.value)}
              placeholder="Enter new conversation title"
              onKeyDown={(e) => e.key === 'Enter' && handleSaveRename()}
              autoFocus
            />
          </div>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" size="sm" onClick={() => setRenameTarget(null)}>
              Cancel
            </Button>
            <Button size="sm" onClick={handleSaveRename} disabled={!newTitleInput.trim()}>
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteTargetId} onOpenChange={(open) => !open && setDeleteTargetId(null)}>
        <AlertDialogContent className="sm:max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-base">Delete this conversation?</AlertDialogTitle>
            <AlertDialogDescription className="text-xs">
              This action cannot be undone. This conversation and all its messages, uploads, and notes will be permanently removed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="h-8 text-xs">Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleConfirmDelete}
              className="h-8 text-xs bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </aside>
  );
};

interface ConversationRowProps {
  item: ConversationItem;
  isActive: boolean;
  onSelect: () => void;
  onPinToggle: () => void;
  onRename: () => void;
  onDelete: () => void;
}

const ConversationRow: React.FC<ConversationRowProps> = ({
  item,
  isActive,
  onSelect,
  onPinToggle,
  onRename,
  onDelete,
}) => {
  return (
    <div
      onClick={onSelect}
      className={cn(
        "group relative flex items-center justify-between px-2.5 py-2 rounded-lg cursor-pointer transition-all duration-150 text-xs",
        isActive 
          ? "bg-accent/80 text-foreground font-medium shadow-sm border border-accent/40" 
          : "text-muted-foreground hover:bg-accent/40 hover:text-foreground"
      )}
    >
      <div className="flex items-center gap-2 min-w-0 flex-1 pr-1">
        {item.is_pinned ? (
          <Pin className="w-3.5 h-3.5 text-amber-500 flex-shrink-0 fill-amber-500/20" />
        ) : (
          <MessageSquare className="w-3.5 h-3.5 flex-shrink-0 opacity-60 group-hover:opacity-100" />
        )}
        <span className="truncate text-xs font-normal" title={item.title}>
          {item.title || 'Untitled Conversation'}
        </span>
      </div>

      <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
        <DropdownMenu>
          <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6 text-muted-foreground hover:text-foreground"
            >
              <MoreHorizontal className="w-3.5 h-3.5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-40 text-xs">
            <DropdownMenuItem 
              onClick={(e) => { e.stopPropagation(); onRename(); }}
              className="gap-2 text-xs"
            >
              <Edit2 className="w-3.5 h-3.5" />
              <span>Rename</span>
            </DropdownMenuItem>

            <DropdownMenuItem 
              onClick={(e) => { e.stopPropagation(); onPinToggle(); }}
              className="gap-2 text-xs"
            >
              {item.is_pinned ? (
                <>
                  <PinOff className="w-3.5 h-3.5 text-amber-500" />
                  <span>Unpin</span>
                </>
              ) : (
                <>
                  <Pin className="w-3.5 h-3.5" />
                  <span>Pin</span>
                </>
              )}
            </DropdownMenuItem>

            <DropdownMenuSeparator />

            <DropdownMenuItem 
              onClick={(e) => { e.stopPropagation(); onDelete(); }}
              className="gap-2 text-xs text-destructive focus:text-destructive"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
};
