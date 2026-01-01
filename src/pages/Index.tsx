/**
 * Index Page - Main Entry Point
 * 
 * This is the main page of the Kanban application.
 * It renders the Board Selector and Kanban Board components.
 * 
 * State Flow:
 * 1. useKanbanData hook manages all data fetching and CRUD operations
 * 2. BoardSelector allows switching between boards
 * 3. KanbanBoard displays the selected board's lists and tasks
 * 4. Real-time subscriptions keep everything in sync
 */

import React from 'react';
import { useKanbanData } from '@/hooks/useKanbanData';
import { BoardSelector } from '@/components/BoardSelector';
import { KanbanBoard } from '@/components/KanbanBoard';
import { Skeleton } from '@/components/ui/skeleton';
import { LayoutDashboard, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';

const Index: React.FC = () => {
  // ============================================================================
  // DATA MANAGEMENT
  // The useKanbanData hook handles:
  // - Fetching boards, lists, and tasks from Supabase
  // - Real-time subscriptions for live updates
  // - All CRUD operations with optimistic updates
  // ============================================================================
  
  const {
    boards,
    selectedBoardId,
    lists,
    tasks,
    isLoading,
    selectBoard,
    createBoard,
    updateBoard,
    deleteBoard,
    createList,
    updateList,
    deleteList,
    reorderLists,
    createTask,
    updateTask,
    deleteTask,
    reorderTasks,
  } = useKanbanData();

  // ============================================================================
  // LOADING STATE
  // ============================================================================
  
  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        {/* Header skeleton */}
        <div className="bg-card border-b border-border px-4 py-3">
          <div className="flex items-center gap-4">
            <Skeleton className="h-8 w-32" />
            <Skeleton className="h-8 w-24" />
            <Skeleton className="h-8 w-24" />
          </div>
        </div>
        
        {/* Board skeleton */}
        <div className="flex-1 p-6 flex gap-4">
          <Skeleton className="h-96 w-80" />
          <Skeleton className="h-96 w-80" />
          <Skeleton className="h-96 w-80" />
        </div>
      </div>
    );
  }

  // ============================================================================
  // EMPTY STATE - NO BOARDS
  // ============================================================================
  
  if (boards.length === 0) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center">
        <div className="text-center space-y-6 max-w-md px-4">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary/10">
            <LayoutDashboard className="h-10 w-10 text-primary" />
          </div>
          <h1 className="text-3xl font-bold">Welcome to Kanban</h1>
          <p className="text-muted-foreground">
            Organize your tasks visually with boards, lists, and cards. 
            Get started by creating your first board.
          </p>
          <Button 
            size="lg" 
            onClick={() => createBoard('My First Board')}
            className="gap-2"
          >
            <Plus className="h-5 w-5" />
            Create Your First Board
          </Button>
        </div>
      </div>
    );
  }

  // ============================================================================
  // MAIN RENDER
  // ============================================================================

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* ====================================================================== */}
      {/* BOARD SELECTOR - Top navigation for switching between boards */}
      {/* ====================================================================== */}
      <BoardSelector
        boards={boards}
        selectedBoardId={selectedBoardId}
        onSelectBoard={selectBoard}
        onCreateBoard={createBoard}
        onUpdateBoard={updateBoard}
        onDeleteBoard={deleteBoard}
      />

      {/* ====================================================================== */}
      {/* KANBAN BOARD - The main drag-and-drop board area */}
      {/* ====================================================================== */}
      {selectedBoardId ? (
        <KanbanBoard
          lists={lists}
          tasks={tasks}
          onCreateList={createList}
          onUpdateList={updateList}
          onDeleteList={deleteList}
          onReorderLists={reorderLists}
          onCreateTask={createTask}
          onUpdateTask={updateTask}
          onDeleteTask={deleteTask}
          onReorderTasks={reorderTasks}
        />
      ) : (
        // No board selected fallback (shouldn't happen normally)
        <div className="flex-1 flex items-center justify-center">
          <p className="text-muted-foreground">Select a board to get started</p>
        </div>
      )}
    </div>
  );
};

export default Index;
