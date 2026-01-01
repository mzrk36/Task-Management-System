/**
 * Supabase Helper Functions
 * 
 * This file contains all the CRUD operations for boards, lists, and tasks.
 * Each function interacts with the Supabase database and handles errors gracefully.
 */

import { supabase } from "@/integrations/supabase/client";

// ============================================================================
// TYPE DEFINITIONS
// ============================================================================

export interface Board {
  id: string;
  title: string;
  created_at: string;
}

export interface List {
  id: string;
  board_id: string;
  title: string;
  position: number;
  created_at: string;
}

export interface Task {
  id: string;
  list_id: string;
  title: string;
  description: string;
  position: number;
  created_at: string;
}

// ============================================================================
// BOARD OPERATIONS
// ============================================================================

/**
 * Fetches all boards from the database
 * Orders by creation date (newest first)
 */
export const fetchBoards = async (): Promise<Board[]> => {
  const { data, error } = await supabase
    .from('boards')
    .select('*')
    .order('created_at', { ascending: true });

  if (error) {
    console.error('Error fetching boards:', error);
    throw error;
  }

  return data || [];
};

/**
 * Creates a new board with the given title
 */
export const createBoard = async (title: string): Promise<Board> => {
  const { data, error } = await supabase
    .from('boards')
    .insert({ title })
    .select()
    .single();

  if (error) {
    console.error('Error creating board:', error);
    throw error;
  }

  return data;
};

/**
 * Updates an existing board's title
 */
export const updateBoard = async (id: string, title: string): Promise<Board> => {
  const { data, error } = await supabase
    .from('boards')
    .update({ title })
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('Error updating board:', error);
    throw error;
  }

  return data;
};

/**
 * Deletes a board and all its associated lists and tasks (cascade delete)
 */
export const deleteBoard = async (id: string): Promise<void> => {
  const { error } = await supabase
    .from('boards')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting board:', error);
    throw error;
  }
};

// ============================================================================
// LIST OPERATIONS
// ============================================================================

/**
 * Fetches all lists for a specific board
 * Orders by position (ascending)
 */
export const fetchLists = async (boardId: string): Promise<List[]> => {
  const { data, error } = await supabase
    .from('lists')
    .select('*')
    .eq('board_id', boardId)
    .order('position', { ascending: true });

  if (error) {
    console.error('Error fetching lists:', error);
    throw error;
  }

  return data || [];
};

/**
 * Creates a new list in the specified board
 * Automatically sets position to the end of the list
 */
export const createList = async (boardId: string, title: string, position: number): Promise<List> => {
  const { data, error } = await supabase
    .from('lists')
    .insert({ board_id: boardId, title, position })
    .select()
    .single();

  if (error) {
    console.error('Error creating list:', error);
    throw error;
  }

  return data;
};

/**
 * Updates a list's title
 */
export const updateList = async (id: string, title: string): Promise<List> => {
  const { data, error } = await supabase
    .from('lists')
    .update({ title })
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('Error updating list:', error);
    throw error;
  }

  return data;
};

/**
 * Updates multiple lists' positions (for reordering)
 */
export const updateListPositions = async (updates: { id: string; position: number }[]): Promise<void> => {
  // Use Promise.all to update all positions concurrently
  const promises = updates.map(({ id, position }) =>
    supabase.from('lists').update({ position }).eq('id', id)
  );

  const results = await Promise.all(promises);

  // Check for any errors
  const error = results.find((r) => r.error)?.error;
  if (error) {
    console.error('Error updating list positions:', error);
    throw error;
  }
};

/**
 * Deletes a list and all its associated tasks (cascade delete)
 */
export const deleteList = async (id: string): Promise<void> => {
  const { error } = await supabase
    .from('lists')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting list:', error);
    throw error;
  }
};

// ============================================================================
// TASK OPERATIONS
// ============================================================================

/**
 * Fetches all tasks for a specific list
 * Orders by position (ascending)
 */
export const fetchTasks = async (listId: string): Promise<Task[]> => {
  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .eq('list_id', listId)
    .order('position', { ascending: true });

  if (error) {
    console.error('Error fetching tasks:', error);
    throw error;
  }

  return data || [];
};

/**
 * Fetches all tasks for multiple lists at once
 */
export const fetchTasksForLists = async (listIds: string[]): Promise<Task[]> => {
  if (listIds.length === 0) return [];

  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .in('list_id', listIds)
    .order('position', { ascending: true });

  if (error) {
    console.error('Error fetching tasks for lists:', error);
    throw error;
  }

  return data || [];
};

/**
 * Creates a new task in the specified list
 */
export const createTask = async (
  listId: string,
  title: string,
  description: string,
  position: number
): Promise<Task> => {
  const { data, error } = await supabase
    .from('tasks')
    .insert({ list_id: listId, title, description, position })
    .select()
    .single();

  if (error) {
    console.error('Error creating task:', error);
    throw error;
  }

  return data;
};

/**
 * Updates a task's title and/or description
 */
export const updateTask = async (
  id: string,
  updates: { title?: string; description?: string }
): Promise<Task> => {
  const { data, error } = await supabase
    .from('tasks')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('Error updating task:', error);
    throw error;
  }

  return data;
};

/**
 * Updates a task's list and/or position (for drag and drop)
 */
export const updateTaskPosition = async (
  id: string,
  listId: string,
  position: number
): Promise<void> => {
  const { error } = await supabase
    .from('tasks')
    .update({ list_id: listId, position })
    .eq('id', id);

  if (error) {
    console.error('Error updating task position:', error);
    throw error;
  }
};

/**
 * Updates multiple tasks' positions (for reordering within a list)
 */
export const updateTaskPositions = async (
  updates: { id: string; list_id: string; position: number }[]
): Promise<void> => {
  const promises = updates.map(({ id, list_id, position }) =>
    supabase.from('tasks').update({ list_id, position }).eq('id', id)
  );

  const results = await Promise.all(promises);

  const error = results.find((r) => r.error)?.error;
  if (error) {
    console.error('Error updating task positions:', error);
    throw error;
  }
};

/**
 * Deletes a task
 */
export const deleteTask = async (id: string): Promise<void> => {
  const { error } = await supabase
    .from('tasks')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting task:', error);
    throw error;
  }
};
