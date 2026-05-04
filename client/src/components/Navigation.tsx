import { Link, useLocation } from "wouter";
import { ChefHat, UtensilsCrossed, Calendar, LogOut, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function Navigation() {
  const [location, setLocation] = useLocation();
  const { user, logout } = useAuth();

  return (
    <nav className="border-b-4 border-double border-primary/20 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
      <div className="container mx-auto px-4 h-20 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="bg-primary text-primary-foreground p-2 rounded-full shadow-lg group-hover:scale-110 transition-transform duration-300">
            <ChefHat size={28} strokeWidth={2.5} />
          </div>
          <div>
            <h1 className="text-2xl font-display font-medium text-stone-900 tracking-tight leading-none">
              Fridge Gourmet <span className="text-emerald-500 font-light text-xl">AI</span>
            </h1>
          </div>
        </Link>

        <div className="flex items-center gap-1 sm:gap-2">
          <div className="flex gap-1 sm:gap-2">
            <NavLink href="/" active={location === "/"}>
              <ChefHat className="w-4 h-4 mr-1.5" />
              Generator
            </NavLink>
            <NavLink href="/meal-plan" active={location === "/meal-plan"}>
              <Calendar className="w-4 h-4 mr-1.5" />
              Meal Plan
            </NavLink>
            <NavLink href="/menu" active={location === "/menu"}>
              <UtensilsCrossed className="w-4 h-4 mr-1.5" />
              My Menu
            </NavLink>
          </div>

          {user && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="ml-2 border-2 border-primary/20 font-bold text-primary hover:bg-primary hover:text-primary-foreground transition-all"
                  data-testid="button-user-menu"
                >
                  <User className="w-4 h-4 mr-1.5" />
                  {user.username}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48 font-serif">
                <div className="px-3 py-2">
                  <p className="text-xs font-bold uppercase text-muted-foreground">Signed in as</p>
                  <p className="text-sm font-semibold text-primary truncate">{user.email}</p>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => setLocation("/profile")}
                  className="cursor-pointer font-medium"
                >
                  <User className="w-4 h-4 mr-2" />
                  Profile Preferences
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => logout.mutate()}
                  disabled={logout.isPending}
                  className="text-destructive focus:text-destructive cursor-pointer font-medium"
                  data-testid="button-logout"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  {logout.isPending ? "Signing out..." : "Sign Out"}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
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
        "flex items-center px-3 py-2 rounded-lg font-bold transition-all duration-200 uppercase tracking-wide text-sm",
        active
          ? "bg-primary text-primary-foreground shadow-md -translate-y-0.5"
          : "text-muted-foreground hover:bg-primary/5 hover:text-primary"
      )}
    >
      {children}
    </Link>
  );
}
