/**
 * KanbanBoard Component
 * 
 * The main board component that renders all lists and handles
 * drag and drop functionality using @hello-pangea/dnd.
 * 
 * Drag & Drop Flow:
 * 1. DragDropContext wraps the entire board
 * 2. Lists are rendered inside a Droppable (type="list")
 * 3. Each List is a Draggable that contains a Droppable for tasks
 * 4. Tasks are Draggables within their list's Droppable
 * 
 * When a drag ends:
 * - We determine if it's a list or task being dragged
 * - Calculate the new positions
 * - Update local state optimistically
 * - Sync changes to Supabase
 */

import React, { useState } from 'react';
import {
  DragDropContext,
  Droppable,
  DropResult,
} from '@hello-pangea/dnd';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { KanbanList } from './KanbanList';
import { List, Task } from '@/utils/supabaseHelpers';

interface KanbanBoardProps {
  lists: List[];
  tasks: Task[];
  onCreateList: (title: string) => void;
  onUpdateList: (id: string, title: string) => void;
  onDeleteList: (id: string) => void;
  onReorderLists: (lists: List[]) => void;
  onCreateTask: (listId: string, title: string, description?: string) => void;
  onUpdateTask: (id: string, updates: { title?: string; description?: string }) => void;
  onDeleteTask: (id: string) => void;
  onReorderTasks: (
    taskId: string,
    sourceListId: string,
    destListId: string,
    newIndex: number
  ) => void;
}

export const KanbanBoard: React.FC<KanbanBoardProps> = ({
  lists,
  tasks,
  onCreateList,
  onUpdateList,
  onDeleteList,
  onReorderLists,
  onCreateTask,
  onUpdateTask,
  onDeleteTask,
  onReorderTasks,
}) => {
  // ============================================================================
  // LOCAL STATE FOR ADDING NEW LIST
  // ============================================================================
  
  const [isAddingList, setIsAddingList] = useState(false);
  const [newListTitle, setNewListTitle] = useState('');

  // ============================================================================
  // DRAG AND DROP HANDLER
  // ============================================================================

  /**
   * Called when a drag operation ends
   * Handles both list reordering and task reordering/moving
   */
  const handleDragEnd = (result: DropResult) => {
    const { source, destination, type, draggableId } = result;

    // If dropped outside a valid droppable, do nothing
    if (!destination) return;

    // If dropped in the same position, do nothing
    if (
      source.droppableId === destination.droppableId &&
      source.index === destination.index
    ) {
      return;
    }

    // ========================================================================
    // HANDLE LIST REORDERING
    // ========================================================================
    if (type === 'list') {
      // Create a copy of the lists array
      const reorderedLists = Array.from(lists);
      
      // Remove the list from its original position
      const [movedList] = reorderedLists.splice(source.index, 1);
      
      // Insert it at the new position
      reorderedLists.splice(destination.index, 0, movedList);

      // Update positions for all affected lists
      const updatedLists = reorderedLists.map((list, index) => ({
        ...list,
        position: index,
      }));

      // Call the reorder handler (updates state and syncs to Supabase)
      onReorderLists(updatedLists);
      return;
    }

    // ========================================================================
    // HANDLE TASK REORDERING/MOVING
    // ========================================================================
    if (type === 'task') {
      // Extract the task ID from the draggableId
      const taskId = draggableId;
      
      // Call the reorder handler with all necessary info
      onReorderTasks(
        taskId,
        source.droppableId,
        destination.droppableId,
        destination.index
      );
    }
  };

  // ============================================================================
  // LIST CREATION HANDLERS
  // ============================================================================

  const handleAddList = () => {
    if (newListTitle.trim()) {
      // Call Supabase create via props
      onCreateList(newListTitle.trim());
      setNewListTitle('');
      setIsAddingList(false);
    }
  };

  const handleCancelAddList = () => {
    setNewListTitle('');
    setIsAddingList(false);
  };

  /**
   * Helper to get tasks for a specific list, sorted by position
   */
  const getTasksForList = (listId: string): Task[] => {
    return tasks
      .filter((task) => task.list_id === listId)
      .sort((a, b) => a.position - b.position);
  };

  // ============================================================================
  // RENDER
  // ============================================================================

  return (
    <div className="kanban-board flex-1 overflow-x-auto">
      {/* DragDropContext provides the drag and drop context for the entire board */}
      <DragDropContext onDragEnd={handleDragEnd}>
        {/* Droppable for lists - allows lists to be reordered */}
        <Droppable droppableId="board" type="list" direction="horizontal">
          {(provided) => (
            <div
              ref={provided.innerRef}
              {...provided.droppableProps}
              className="flex gap-4 items-start min-h-[calc(100vh-120px)] pb-4"
            >
              {/* Render each list as a Draggable */}
              {lists
                .sort((a, b) => a.position - b.position)
                .map((list, index) => (
                  <KanbanList
                    key={list.id}
                    list={list}
                    tasks={getTasksForList(list.id)}
                    index={index}
                    onUpdateList={onUpdateList}
                    onDeleteList={onDeleteList}
                    onCreateTask={onCreateTask}
                    onUpdateTask={onUpdateTask}
                    onDeleteTask={onDeleteTask}
                  />
                ))}
              
              {provided.placeholder}

              {/* ============================================================================ */}
              {/* ADD NEW LIST SECTION */}
              {/* ============================================================================ */}
              <div className="flex-shrink-0 w-72 md:w-80">
                {isAddingList ? (
                  <div className="kanban-list space-y-3">
                    <Input
                      value={newListTitle}
                      onChange={(e) => setNewListTitle(e.target.value)}
                      placeholder="Enter list title..."
                      autoFocus
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleAddList();
                        if (e.key === 'Escape') handleCancelAddList();
                      }}
                    />
                    <div className="flex gap-2">
                      <Button size="sm" onClick={handleAddList}>
                        Add List
                      </Button>
                      <Button size="sm" variant="ghost" onClick={handleCancelAddList}>
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => setIsAddingList(true)}
                    className="w-full p-3 rounded-xl bg-secondary/50 hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors flex items-center gap-2 justify-center"
                  >
                    <Plus className="h-5 w-5" />
                    Add another list
                  </button>
                )}
              </div>
            </div>
          )}
        </Droppable>
      </DragDropContext>
    </div>
  );
};
