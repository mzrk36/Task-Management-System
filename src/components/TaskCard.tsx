/**
 * TaskCard Component
 * 
 * Displays a single task with title, description, and creation timestamp.
 * Supports editing and deletion.
 * Wrapped with Draggable for drag and drop functionality.
 */

import React, { useState } from 'react';
import { Draggable } from '@hello-pangea/dnd';
import { format } from 'date-fns';
import { Pencil, Trash2, X, Check, GripVertical, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Task } from '@/utils/supabaseHelpers';

interface TaskCardProps {
  task: Task;
  index: number;
  onUpdate: (id: string, updates: { title?: string; description?: string }) => void;
  onDelete: (id: string) => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  index,
  onUpdate,
  onDelete,
}) => {
  // ============================================================================
  // LOCAL STATE FOR EDITING
  // ============================================================================
  
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title);
  const [editDescription, setEditDescription] = useState(task.description || '');

  // ============================================================================
  // EVENT HANDLERS
  // ============================================================================

  const handleSave = () => {
    if (editTitle.trim()) {
      // Call the Supabase update function via props
      onUpdate(task.id, {
        title: editTitle.trim(),
        description: editDescription.trim(),
      });
      setIsEditing(false);
    }
  };

  const handleCancel = () => {
    setEditTitle(task.title);
    setEditDescription(task.description || '');
    setIsEditing(false);
  };

  const handleDelete = () => {
    // Call the Supabase delete function via props
    onDelete(task.id);
  };

  // Format the creation timestamp
  const formattedDate = format(new Date(task.created_at), 'MMM d, yyyy h:mm a');

  // ============================================================================
  // RENDER
  // ============================================================================

  return (
    <Draggable draggableId={task.id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          className={`task-card group ${
            snapshot.isDragging ? 'task-card-dragging' : ''
          }`}
        >
          {/* Drag Handle */}
          <div
            {...provided.dragHandleProps}
            className="absolute top-2 left-2 opacity-0 group-hover:opacity-100 transition-opacity cursor-grab"
          >
            <GripVertical className="h-4 w-4 text-muted-foreground" />
          </div>

          {isEditing ? (
            // ============================================================================
            // EDIT MODE
            // ============================================================================
            <div className="space-y-3 pl-6">
              <Input
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                placeholder="Task title"
                className="text-sm font-medium"
                autoFocus
              />
              <Textarea
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                placeholder="Add a description..."
                className="text-sm min-h-[60px] resize-none"
              />
              <div className="flex gap-2">
                <Button size="sm" onClick={handleSave} className="h-7">
                  <Check className="h-3 w-3 mr-1" />
                  Save
                </Button>
                <Button size="sm" variant="ghost" onClick={handleCancel} className="h-7">
                  <X className="h-3 w-3 mr-1" />
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            // ============================================================================
            // VIEW MODE
            // ============================================================================
            <div className="pl-6">
              {/* Task Title */}
              <h4 className="font-medium text-sm text-foreground mb-1">
                {task.title}
              </h4>

              {/* Task Description (if exists) */}
              {task.description && (
                <p className="text-xs text-muted-foreground mb-2 line-clamp-2">
                  {task.description}
                </p>
              )}

              {/* Timestamp */}
              <div className="flex items-center gap-1 text-xs text-muted-foreground mb-2">
                <Clock className="h-3 w-3" />
                <span>{formattedDate}</span>
              </div>

              {/* Action Buttons - Show on hover */}
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setIsEditing(true)}
                  className="h-6 px-2"
                >
                  <Pencil className="h-3 w-3" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={handleDelete}
                  className="h-6 px-2 text-destructive hover:text-destructive"
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </Draggable>
  );
};
