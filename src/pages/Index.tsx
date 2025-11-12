import { TodoList } from "@/components/TodoList";

const Index = () => {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-2xl space-y-6">
        <div className="text-center">
          <h1 className="mb-2 text-4xl font-bold">Todo App</h1>
          <p className="text-muted-foreground">Manage your tasks efficiently</p>
        </div>
        <TodoList />
      </div>
    </div>
  );
};

export default Index;
