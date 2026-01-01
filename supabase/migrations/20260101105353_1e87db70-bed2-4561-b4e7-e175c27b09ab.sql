-- Create boards table
CREATE TABLE public.boards (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create lists table with position for ordering
CREATE TABLE public.lists (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  board_id UUID NOT NULL REFERENCES public.boards(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  position INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create tasks table with position for ordering
CREATE TABLE public.tasks (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  list_id UUID NOT NULL REFERENCES public.lists(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  position INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security (allowing public access for this demo)
ALTER TABLE public.boards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;

-- Create policies for public access (no auth required for this demo)
CREATE POLICY "Allow public read access on boards" ON public.boards FOR SELECT USING (true);
CREATE POLICY "Allow public insert access on boards" ON public.boards FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update access on boards" ON public.boards FOR UPDATE USING (true);
CREATE POLICY "Allow public delete access on boards" ON public.boards FOR DELETE USING (true);

CREATE POLICY "Allow public read access on lists" ON public.lists FOR SELECT USING (true);
CREATE POLICY "Allow public insert access on lists" ON public.lists FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update access on lists" ON public.lists FOR UPDATE USING (true);
CREATE POLICY "Allow public delete access on lists" ON public.lists FOR DELETE USING (true);

CREATE POLICY "Allow public read access on tasks" ON public.tasks FOR SELECT USING (true);
CREATE POLICY "Allow public insert access on tasks" ON public.tasks FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update access on tasks" ON public.tasks FOR UPDATE USING (true);
CREATE POLICY "Allow public delete access on tasks" ON public.tasks FOR DELETE USING (true);

-- Enable realtime for all tables
ALTER PUBLICATION supabase_realtime ADD TABLE public.boards;
ALTER PUBLICATION supabase_realtime ADD TABLE public.lists;
ALTER PUBLICATION supabase_realtime ADD TABLE public.tasks;

-- Create indexes for better performance
CREATE INDEX idx_lists_board_id ON public.lists(board_id);
CREATE INDEX idx_lists_position ON public.lists(position);
CREATE INDEX idx_tasks_list_id ON public.tasks(list_id);
CREATE INDEX idx_tasks_position ON public.tasks(position);