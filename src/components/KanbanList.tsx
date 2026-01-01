/**
 * KanbanList Component
 * 
 * Displays a single list (column) in the Kanban board.
 * Contains a header with list title and a droppable area for tasks.
 * Supports adding, editing, and deleting tasks.
 * Wrapped with Draggable for list reordering.
 */

import React, { useState } from 'react';
import { Draggable, Droppable } from '@hello-pangea/dnd';
import { Plus, MoreHorizontal, Pencil, Trash2, X, Check, GripVertical } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { TaskCard } from './TaskCard';
import { List, Task } from '@/utils/supabaseHelpers';

interface KanbanListProps {
  list: List;
  tasks: Task[];
  index: number;
  onUpdateList: (id: string, title: string) => void;
  onDeleteList: (id: string) => void;
  onCreateTask: (listId: string, title: string, description?: string) => void;
  onUpdateTask: (id: string, updates: { title?: string; description?: string }) => void;
  onDeleteTask: (id: string) => void;
}

export const KanbanList: React.FC<KanbanListProps> = ({
  list,
  tasks,
  index,
  onUpdateList,
  onDeleteList,
  onCreateTask,
  onUpdateTask,
  onDeleteTask,
}) => {
  // ============================================================================
  // LOCAL STATE
  // ============================================================================
  
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [editTitle, setEditTitle] = useState(list.title);
  const [isAddingTask, setIsAddingTask] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');

  // ============================================================================
  // LIST TITLE HANDLERS
  // ============================================================================

  const handleSaveTitle = () => {
    if (editTitle.trim()) {
      // Call Supabase update via props
      onUpdateList(list.id, editTitle.trim());
      setIsEditingTitle(false);
    }
  };

  const handleCancelEdit = () => {
    setEditTitle(list.title);
    setIsEditingTitle(false);
  };

  // ============================================================================
  // TASK HANDLERS
  // ============================================================================

  const handleAddTask = () => {
    if (newTaskTitle.trim()) {
      // Call Supabase create via props
      onCreateTask(list.id, newTaskTitle.trim());
      setNewTaskTitle('');
      setIsAddingTask(false);
    }
  };

  const handleCancelAddTask = () => {
    setNewTaskTitle('');
    setIsAddingTask(false);
  };

  // ============================================================================
  // RENDER
  // ============================================================================

  return (
    <Draggable draggableId={`list-${list.id}`} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          className={`kanban-list ${snapshot.isDragging ? 'rotate-2 scale-105' : ''}`}
        >
          {/* ============================================================================ */}
          {/* LIST HEADER */}
          {/* ============================================================================ */}
          <div className="kanban-list-header" {...provided.dragHandleProps}>
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <GripVertical className="h-4 w-4 text-muted-foreground flex-shrink-0 cursor-grab" />
              
              {isEditingTitle ? (
                <div className="flex items-center gap-1 flex-1">
                  <Input
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="h-7 text-sm font-semibold"
                    autoFocus
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSaveTitle();
                      if (e.key === 'Escape') handleCancelEdit();
                    }}
                  />
                  <Button size="sm" variant="ghost" onClick={handleSaveTitle} className="h-7 w-7 p-0">
                    <Check className="h-3 w-3" />
                  </Button>
                  <Button size="sm" variant="ghost" onClick={handleCancelEdit} className="h-7 w-7 p-0">
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              ) : (
                <span className="truncate">{list.title}</span>
              )}
              
              {/* Task count badge */}
              <span className="text-xs text-muted-foreground bg-secondary px-2 py-0.5 rounded-full">
                {tasks.length}
              </span>
            </div>

            {/* List Actions Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="h-7 w-7 p-0">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setIsEditingTitle(true)}>
                  <Pencil className="h-4 w-4 mr-2" />
                  Edit Title
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => onDeleteList(list.id)}
                  className="text-destructive focus:text-destructive"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete List
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* ============================================================================ */}
          {/* DROPPABLE TASK AREA */}
          {/* ============================================================================ */}
          <Droppable droppableId={list.id} type="task">
            {(droppableProvided, droppableSnapshot) => (
              <div
                ref={droppableProvided.innerRef}
                {...droppableProvided.droppableProps}
                className={`min-h-[100px] max-h-[calc(100vh-280px)] overflow-y-auto scrollbar-thin p-1 rounded-lg transition-colors ${
                  droppableSnapshot.isDraggingOver ? 'bg-primary/10' : ''
                }`}
              >
                {/* Render all tasks in this list */}
                {tasks.map((task, taskIndex) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    index={taskIndex}
                    onUpdate={onUpdateTask}
                    onDelete={onDeleteTask}
                  />
                ))}
                {droppableProvided.placeholder}

                {/* Empty state */}
                {tasks.length === 0 && !droppableSnapshot.isDraggingOver && (
                  <div className="text-center py-8 text-muted-foreground text-sm">
                    No tasks yet
                  </div>
                )}
              </div>
            )}
          </Droppable>

          {/* ============================================================================ */}
          {/* ADD TASK SECTION */}
          {/* ============================================================================ */}
          {isAddingTask ? (
            <div className="p-2 space-y-2">
              <Input
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                placeholder="Enter task title..."
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleAddTask();
                  if (e.key === 'Escape') handleCancelAddTask();
                }}
              />
              <div className="flex gap-2">
                <Button size="sm" onClick={handleAddTask}>
                  Add Task
                </Button>
                <Button size="sm" variant="ghost" onClick={handleCancelAddTask}>
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setIsAddingTask(true)}
              className="add-button mt-2"
            >
              <Plus className="h-4 w-4" />
              Add a task
            </button>
          )}
        </div>
      )}
    </Draggable>
  );
};
