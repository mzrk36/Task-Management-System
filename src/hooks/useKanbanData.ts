/**
 * Custom Hook: useKanbanData
 * 
 * This hook manages all Kanban board data including:
 * - Fetching and caching boards, lists, and tasks
 * - Real-time subscriptions for live updates
 * - CRUD operations with optimistic updates
 */

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import {
  Board,
  List,
  Task,
  fetchBoards,
  fetchLists,
  fetchTasksForLists,
  createBoard,
  updateBoard,
  deleteBoard,
  createList,
  updateList,
  deleteList,
  updateListPositions,
  createTask,
  updateTask,
  deleteTask,
  updateTaskPositions,
} from '@/utils/supabaseHelpers';
import { useToast } from '@/hooks/use-toast';

/**
 * Main hook for managing Kanban board state and operations
 */
export const useKanbanData = () => {
  // ============================================================================
  // STATE MANAGEMENT
  // ============================================================================
  
  const [boards, setBoards] = useState<Board[]>([]);
  const [selectedBoardId, setSelectedBoardId] = useState<string | null>(null);
  const [lists, setLists] = useState<List[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  // ============================================================================
  // DATA FETCHING
  // ============================================================================

  /**
   * Fetches all boards and selects the first one if none selected
   */
  const loadBoards = useCallback(async () => {
    try {
      const data = await fetchBoards();
      setBoards(data);
      
      // Auto-select first board if none selected
      if (data.length > 0 && !selectedBoardId) {
        setSelectedBoardId(data[0].id);
      }
    } catch (error) {
      toast({
        title: 'Error loading boards',
        description: 'Please try refreshing the page',
        variant: 'destructive',
      });
    }
  }, [selectedBoardId, toast]);

  /**
   * Fetches lists and tasks for the selected board
   */
  const loadBoardData = useCallback(async () => {
    if (!selectedBoardId) {
      setLists([]);
      setTasks([]);
      return;
    }

    try {
      // Fetch lists for the selected board
      const listsData = await fetchLists(selectedBoardId);
      setLists(listsData);

      // Fetch all tasks for these lists
      const listIds = listsData.map((l) => l.id);
      const tasksData = await fetchTasksForLists(listIds);
      setTasks(tasksData);
    } catch (error) {
      toast({
        title: 'Error loading board data',
        description: 'Please try refreshing the page',
        variant: 'destructive',
      });
    }
  }, [selectedBoardId, toast]);

  // ============================================================================
  // REAL-TIME SUBSCRIPTIONS
  // ============================================================================

  useEffect(() => {
    /**
     * Subscribe to real-time changes on boards, lists, and tasks tables
     * This ensures the UI updates automatically when data changes
     */
    const channel = supabase
      .channel('kanban-changes')
      // Listen for board changes
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'boards' },
        () => {
          console.log('Board change detected, reloading boards...');
          loadBoards();
        }
      )
      // Listen for list changes
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'lists' },
        () => {
          console.log('List change detected, reloading board data...');
          loadBoardData();
        }
      )
      // Listen for task changes
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'tasks' },
        () => {
          console.log('Task change detected, reloading board data...');
          loadBoardData();
        }
      )
      .subscribe();

    // Cleanup subscription on unmount
    return () => {
      supabase.removeChannel(channel);
    };
  }, [loadBoards, loadBoardData]);

  // ============================================================================
  // INITIAL DATA LOAD
  // ============================================================================

  useEffect(() => {
    const init = async () => {
      setIsLoading(true);
      await loadBoards();
      setIsLoading(false);
    };
    init();
  }, [loadBoards]);

  useEffect(() => {
    loadBoardData();
  }, [loadBoardData]);

  // ============================================================================
  // BOARD OPERATIONS
  // ============================================================================

  const handleCreateBoard = async (title: string) => {
    try {
      const newBoard = await createBoard(title);
      setBoards((prev) => [...prev, newBoard]);
      setSelectedBoardId(newBoard.id);
      toast({ title: 'Board created successfully' });
    } catch (error) {
      toast({
        title: 'Error creating board',
        variant: 'destructive',
      });
    }
  };

  const handleUpdateBoard = async (id: string, title: string) => {
    try {
      await updateBoard(id, title);
      setBoards((prev) =>
        prev.map((b) => (b.id === id ? { ...b, title } : b))
      );
      toast({ title: 'Board updated successfully' });
    } catch (error) {
      toast({
        title: 'Error updating board',
        variant: 'destructive',
      });
    }
  };

  const handleDeleteBoard = async (id: string) => {
    try {
      await deleteBoard(id);
      setBoards((prev) => prev.filter((b) => b.id !== id));
      
      // Select another board if the deleted one was selected
      if (selectedBoardId === id) {
        const remaining = boards.filter((b) => b.id !== id);
        setSelectedBoardId(remaining.length > 0 ? remaining[0].id : null);
      }
      toast({ title: 'Board deleted successfully' });
    } catch (error) {
      toast({
        title: 'Error deleting board',
        variant: 'destructive',
      });
    }
  };

  // ============================================================================
  // LIST OPERATIONS
  // ============================================================================

  const handleCreateList = async (title: string) => {
    if (!selectedBoardId) return;
    
    try {
      const position = lists.length;
      const newList = await createList(selectedBoardId, title, position);
      setLists((prev) => [...prev, newList]);
      toast({ title: 'List created successfully' });
    } catch (error) {
      toast({
        title: 'Error creating list',
        variant: 'destructive',
      });
    }
  };

  const handleUpdateList = async (id: string, title: string) => {
    try {
      await updateList(id, title);
      setLists((prev) =>
        prev.map((l) => (l.id === id ? { ...l, title } : l))
      );
      toast({ title: 'List updated successfully' });
    } catch (error) {
      toast({
        title: 'Error updating list',
        variant: 'destructive',
      });
    }
  };

  const handleDeleteList = async (id: string) => {
    try {
      await deleteList(id);
      setLists((prev) => prev.filter((l) => l.id !== id));
      setTasks((prev) => prev.filter((t) => t.list_id !== id));
      toast({ title: 'List deleted successfully' });
    } catch (error) {
      toast({
        title: 'Error deleting list',
        variant: 'destructive',
      });
    }
  };

  const handleReorderLists = async (reorderedLists: List[]) => {
    // Optimistic update
    setLists(reorderedLists);

    // Update positions in database
    const updates = reorderedLists.map((list, index) => ({
      id: list.id,
      position: index,
    }));

    try {
      await updateListPositions(updates);
    } catch (error) {
      // Revert on error
      loadBoardData();
      toast({
        title: 'Error reordering lists',
        variant: 'destructive',
      });
    }
  };

  // ============================================================================
  // TASK OPERATIONS
  // ============================================================================

  const handleCreateTask = async (listId: string, title: string, description: string = '') => {
    try {
      const tasksInList = tasks.filter((t) => t.list_id === listId);
      const position = tasksInList.length;
      const newTask = await createTask(listId, title, description, position);
      setTasks((prev) => [...prev, newTask]);
      toast({ title: 'Task created successfully' });
    } catch (error) {
      toast({
        title: 'Error creating task',
        variant: 'destructive',
      });
    }
  };

  const handleUpdateTask = async (id: string, updates: { title?: string; description?: string }) => {
    try {
      await updateTask(id, updates);
      setTasks((prev) =>
        prev.map((t) => (t.id === id ? { ...t, ...updates } : t))
      );
      toast({ title: 'Task updated successfully' });
    } catch (error) {
      toast({
        title: 'Error updating task',
        variant: 'destructive',
      });
    }
  };

  const handleDeleteTask = async (id: string) => {
    try {
      await deleteTask(id);
      setTasks((prev) => prev.filter((t) => t.id !== id));
      toast({ title: 'Task deleted successfully' });
    } catch (error) {
      toast({
        title: 'Error deleting task',
        variant: 'destructive',
      });
    }
  };

  /**
   * Handles task reordering after drag and drop
   * Updates both local state and database
   */
  const handleReorderTasks = async (
    taskId: string,
    sourceListId: string,
    destListId: string,
    newIndex: number
  ) => {
    // Get the task being moved
    const taskToMove = tasks.find((t) => t.id === taskId);
    if (!taskToMove) return;

    // Create updated tasks array
    let updatedTasks = [...tasks];

    // Remove task from its current position
    updatedTasks = updatedTasks.filter((t) => t.id !== taskId);

    // Get tasks in destination list and insert at new position
    const destListTasks = updatedTasks
      .filter((t) => t.list_id === destListId)
      .sort((a, b) => a.position - b.position);

    // Insert the moved task at the new index
    destListTasks.splice(newIndex, 0, { ...taskToMove, list_id: destListId });

    // Update positions for destination list
    const updatedDestTasks = destListTasks.map((t, idx) => ({
      ...t,
      position: idx,
    }));

    // Merge back with other lists' tasks
    const otherTasks = updatedTasks.filter((t) => t.list_id !== destListId);
    const finalTasks = [...otherTasks, ...updatedDestTasks];

    // Optimistic update
    setTasks(finalTasks);

    // Prepare database updates
    const dbUpdates = updatedDestTasks.map((t) => ({
      id: t.id,
      list_id: t.list_id,
      position: t.position,
    }));

    try {
      await updateTaskPositions(dbUpdates);
    } catch (error) {
      // Revert on error
      loadBoardData();
      toast({
        title: 'Error moving task',
        variant: 'destructive',
      });
    }
  };

  // ============================================================================
  // RETURN HOOK API
  // ============================================================================

  return {
    // State
    boards,
    selectedBoardId,
    lists,
    tasks,
    isLoading,
    
    // Board operations
    selectBoard: setSelectedBoardId,
    createBoard: handleCreateBoard,
    updateBoard: handleUpdateBoard,
    deleteBoard: handleDeleteBoard,
    
    // List operations
    createList: handleCreateList,
    updateList: handleUpdateList,
    deleteList: handleDeleteList,
    reorderLists: handleReorderLists,
    
    // Task operations
    createTask: handleCreateTask,
    updateTask: handleUpdateTask,
    deleteTask: handleDeleteTask,
    reorderTasks: handleReorderTasks,
  };
};
