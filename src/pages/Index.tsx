import { TodoList } from "@/components/TodoList";
import { CheckCircle2 } from "lucide-react";

const Index = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <div className="container mx-auto px-4 py-12">
        <div className="flex flex-col items-center space-y-8">
          <div className="text-center space-y-4">
            <div className="flex items-center justify-center gap-3 mb-4">
              <CheckCircle2 className="h-12 w-12 text-primary" />
              <h1 className="text-5xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                Todo App
              </h1>
            </div>
            <p className="text-lg text-muted-foreground max-w-md mx-auto">
              A simple and beautiful way to manage your daily tasks. Add, complete, and organize your todos effortlessly.
            </p>
          </div>
          <TodoList />
        </div>
      </div>
    </div>
  );
};

export default Index;
