import { Link, useLocation } from "wouter";
import { CheckSquare, Target, CalendarClock } from "lucide-react";
import { clsx } from "clsx";

export function Navbar() {
  const [location] = useLocation();

  const navItems = [
    { href: "/", label: "Tasks", icon: CheckSquare },
    { href: "/goals", label: "Goals", icon: Target },
    { href: "/schedule", label: "Schedule", icon: CalendarClock },
  ];

  return (
    <div className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/50 shadow-sm">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between max-w-4xl">
        <div className="font-display font-bold text-xl flex items-center gap-2 text-foreground">
          <div className="w-8 h-8 bg-primary rounded-xl flex items-center justify-center shadow-sm">
            <CheckSquare className="w-5 h-5 text-primary-foreground" />
          </div>
          AI To-Do
        </div>
        
        <nav className="flex gap-1 sm:gap-2">
          {navItems.map((item) => {
            const isActive = location === item.href;
            const Icon = item.icon;
            
            return (
              <Link key={item.href} href={item.href} className={clsx(
                  "flex items-center gap-2 px-3 py-2 sm:px-4 sm:py-2 rounded-xl text-sm font-semibold transition-all outline-none focus-visible:ring-2 focus-visible:ring-primary",
                  isActive 
                    ? "bg-primary/10 text-primary" 
                    : "text-muted-foreground hover:bg-muted/80 hover:text-foreground"
                )}>
                  <Icon className="w-4 h-4" />
                  <span className="hidden sm:inline">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
