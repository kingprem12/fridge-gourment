import { Link, useLocation } from "wouter";
import { ChefHat, UtensilsCrossed, Calendar } from "lucide-react";
import { cn } from "@/lib/utils";

export function Navigation() {
  const [location] = useLocation();

  return (
    <nav className="border-b-4 border-double border-primary/20 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
      <div className="container mx-auto px-4 h-20 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="bg-primary text-primary-foreground p-2 rounded-full shadow-lg group-hover:scale-110 transition-transform duration-300">
            <ChefHat size={28} strokeWidth={2.5} />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-primary leading-none">
              The Retro
            </h1>
            <span className="font-script text-xl text-accent-foreground transform -rotate-2 inline-block">
              Kitchen
            </span>
          </div>
        </Link>

        <div className="flex gap-1 sm:gap-4">
          <NavLink href="/" active={location === "/"}>
            <ChefHat className="w-4 h-4 mr-2" />
            Generator
          </NavLink>
          <NavLink href="/meal-plan" active={location === "/meal-plan"}>
            <Calendar className="w-4 h-4 mr-2" />
            Meal Plan
          </NavLink>
          <NavLink href="/menu" active={location === "/menu"}>
            <UtensilsCrossed className="w-4 h-4 mr-2" />
            My Menu
          </NavLink>
        </div>
      </div>
    </nav>
  );
}

function NavLink({ 
  href, 
  children, 
  active 
}: { 
  href: string; 
  children: React.ReactNode; 
  active: boolean; 
}) {
  return (
    <Link 
      href={href} 
      className={cn(
        "flex items-center px-4 py-2 rounded-lg font-bold transition-all duration-200 uppercase tracking-wide text-sm",
        active 
          ? "bg-primary text-primary-foreground shadow-md -translate-y-0.5" 
          : "text-muted-foreground hover:bg-primary/5 hover:text-primary"
      )}
    >
      {children}
    </Link>
  );
}
