import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { AlertCircle } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-center p-4 bg-background">
      <div className="bg-destructive/10 p-6 rounded-full mb-6">
        <AlertCircle className="w-16 h-16 text-destructive" />
      </div>
      
      <h1 className="text-5xl font-display font-bold text-primary mb-4">404</h1>
      <h2 className="text-2xl font-bold mb-6 font-display">Dish Not Found</h2>
      
      <p className="text-muted-foreground font-serif text-lg max-w-md mb-8">
        Looks like this item has been taken off the menu. 
        Let's get you back to the main course.
      </p>

      <Link href="/">
        <Button className="bg-primary text-primary-foreground hover:bg-primary/90 text-lg px-8 py-6 h-auto">
          Return to Kitchen
        </Button>
      </Link>
    </div>
  );
}
