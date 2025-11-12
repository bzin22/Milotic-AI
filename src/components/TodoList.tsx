import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { Trash2, Plus } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface Todo {
  id: string;
  title: string;
  completed: boolean;
  created_at: string;
}

export const TodoList = () => {
  const [newTodo, setNewTodo] = useState("");
  const queryClient = useQueryClient();

  const { data: todos = [], isLoading } = useQuery({
    queryKey: ["todos"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("todos")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as Todo[];
    },
  });

  const addTodoMutation = useMutation({
    mutationFn: async (title: string) => {
      const { error } = await supabase
        .from("todos")
        .insert({ title });

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["todos"] });
      setNewTodo("");
      toast.success("Todo added!");
    },
    onError: (error) => {
      toast.error("Failed to add todo: " + error.message);
    },
  });

  const toggleTodoMutation = useMutation({
    mutationFn: async ({ id, completed }: { id: string; completed: boolean }) => {
      const { error } = await supabase
        .from("todos")
        .update({ completed: !completed })
        .eq("id", id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["todos"] });
    },
    onError: (error) => {
      toast.error("Failed to update todo: " + error.message);
    },
  });

  const deleteTodoMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("todos")
        .delete()
        .eq("id", id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["todos"] });
      toast.success("Todo deleted!");
    },
    onError: (error) => {
      toast.error("Failed to delete todo: " + error.message);
    },
  });

  const handleAddTodo = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTodo.trim()) {
      addTodoMutation.mutate(newTodo.trim());
    }
  };

  if (isLoading) {
    return <div className="text-center">Loading todos...</div>;
  }

  return (
    <Card className="w-full max-w-2xl shadow-lg">
      <CardHeader className="border-b bg-card/50">
        <CardTitle className="text-2xl">My Todos</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 pt-6">
        <form onSubmit={handleAddTodo} className="flex gap-2">
          <Input
            type="text"
            placeholder="What needs to be done?"
            value={newTodo}
            onChange={(e) => setNewTodo(e.target.value)}
            className="flex-1 h-12 text-base"
          />
          <Button type="submit" disabled={addTodoMutation.isPending} className="h-12 px-6">
            <Plus className="h-5 w-5 mr-2" />
            Add
          </Button>
        </form>

        <div className="space-y-2">
          {todos.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              No todos yet. Add one to get started!
            </p>
          ) : (
            todos.map((todo) => (
              <div
                key={todo.id}
                className="flex items-center gap-4 p-4 rounded-lg border bg-card hover:bg-accent/50 transition-all hover:shadow-md group"
              >
                <Checkbox
                  checked={todo.completed}
                  onCheckedChange={() =>
                    toggleTodoMutation.mutate({ id: todo.id, completed: todo.completed })
                  }
                  className="h-5 w-5"
                />
                <span
                  className={`flex-1 text-base ${
                    todo.completed ? "line-through text-muted-foreground" : "text-foreground"
                  }`}
                >
                  {todo.title}
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => deleteTodoMutation.mutate(todo.id)}
                  disabled={deleteTodoMutation.isPending}
                  className="opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
};
