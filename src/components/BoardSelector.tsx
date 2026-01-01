/**
 * BoardSelector Component
 * 
 * Displays tabs for switching between boards and provides
 * functionality to create, edit, and delete boards.
 */

import React, { useState } from 'react';
import { Plus, Pencil, Trash2, X, Check, LayoutDashboard, MoreVertical } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Board } from '@/utils/supabaseHelpers';

interface BoardSelectorProps {
  boards: Board[];
  selectedBoardId: string | null;
  onSelectBoard: (id: string) => void;
  onCreateBoard: (title: string) => void;
  onUpdateBoard: (id: string, title: string) => void;
  onDeleteBoard: (id: string) => void;
}

export const BoardSelector: React.FC<BoardSelectorProps> = ({
  boards,
  selectedBoardId,
  onSelectBoard,
  onCreateBoard,
  onUpdateBoard,
  onDeleteBoard,
}) => {
  // ============================================================================
  // LOCAL STATE
  // ============================================================================
  
  const [isCreating, setIsCreating] = useState(false);
  const [newBoardTitle, setNewBoardTitle] = useState('');
  const [editingBoardId, setEditingBoardId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');

  // ============================================================================
  // HANDLERS
  // ============================================================================

  const handleCreateBoard = () => {
    if (newBoardTitle.trim()) {
      // Call Supabase create via props
      onCreateBoard(newBoardTitle.trim());
      setNewBoardTitle('');
      setIsCreating(false);
    }
  };

  const handleStartEdit = (board: Board) => {
    setEditingBoardId(board.id);
    setEditTitle(board.title);
  };

  const handleSaveEdit = () => {
    if (editTitle.trim() && editingBoardId) {
      // Call Supabase update via props
      onUpdateBoard(editingBoardId, editTitle.trim());
      setEditingBoardId(null);
      setEditTitle('');
    }
  };

  const handleCancelEdit = () => {
    setEditingBoardId(null);
    setEditTitle('');
  };

  // ============================================================================
  // RENDER
  // ============================================================================

  return (
    <div className="bg-card border-b border-border px-4 py-3">
      <div className="flex items-center gap-4 overflow-x-auto scrollbar-hide">
        {/* Logo/Brand */}
        <div className="flex items-center gap-2 flex-shrink-0 pr-4 border-r border-border">
          <LayoutDashboard className="h-6 w-6 text-primary" />
          <span className="font-bold text-lg">Kanban</span>
        </div>

        {/* Board Tabs */}
        <div className="flex items-center gap-2 flex-1 overflow-x-auto scrollbar-hide">
          {boards.map((board) => (
            <div key={board.id} className="flex-shrink-0">
              {editingBoardId === board.id ? (
                // Edit mode
                <div className="flex items-center gap-1">
                  <Input
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="h-8 w-32 text-sm"
                    autoFocus
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSaveEdit();
                      if (e.key === 'Escape') handleCancelEdit();
                    }}
                  />
                  <Button size="sm" variant="ghost" onClick={handleSaveEdit} className="h-8 w-8 p-0">
                    <Check className="h-3 w-3" />
                  </Button>
                  <Button size="sm" variant="ghost" onClick={handleCancelEdit} className="h-8 w-8 p-0">
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              ) : (
                // View mode - Board tab with context menu
                <div className="flex items-center group">
                  <button
                    onClick={() => onSelectBoard(board.id)}
                    className={`board-tab ${
                      selectedBoardId === board.id
                        ? 'board-tab-active'
                        : 'board-tab-inactive'
                    }`}
                  >
                    {board.title}
                  </button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity ml-1"
                        onClick={(e) => {
                          e.stopPropagation();
                        }}
                      >
                        <MoreVertical className="h-3 w-3" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuItem onClick={() => handleStartEdit(board)}>
                        <Pencil className="h-4 w-4 mr-2" />
                        Rename
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => onDeleteBoard(board.id)}
                        className="text-destructive focus:text-destructive"
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              )}
            </div>
          ))}

          {/* Add Board Button/Dialog */}
          <Dialog open={isCreating} onOpenChange={setIsCreating}>
            <DialogTrigger asChild>
              <Button variant="ghost" size="sm" className="flex-shrink-0">
                <Plus className="h-4 w-4 mr-1" />
                New Board
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Board</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                <Input
                  value={newBoardTitle}
                  onChange={(e) => setNewBoardTitle(e.target.value)}
                  placeholder="Enter board title..."
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleCreateBoard();
                  }}
                />
                <div className="flex justify-end gap-2">
                  <Button variant="ghost" onClick={() => setIsCreating(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleCreateBoard}>Create Board</Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </div>
  );
};
