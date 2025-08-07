import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";

const navigationItems = [
  { href: "/", label: "Dashboard", icon: "fas fa-chart-pie" },
  { href: "/daily-plans", label: "Daily Plans", icon: "fas fa-calendar-day" },
  { href: "/weekly-overview", label: "Weekly Overview", icon: "fas fa-calendar-week" },
  { href: "/food-database", label: "Food Database", icon: "fas fa-database" },
  { href: "/goals", label: "Goals", icon: "fas fa-bullseye" },
];

export default function Sidebar() {
  const [location] = useLocation();

  return (
    <aside className="w-64 bg-white shadow-lg">
      <div className="p-6">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
            <i className="fas fa-utensils text-white text-lg"></i>
          </div>
          <h1 className="text-xl font-bold text-gray-900">NutriPlan</h1>
        </div>
      </div>
      
      <nav className="px-4 pb-6">
        <ul className="space-y-2">
          {navigationItems.map((item) => (
            <li key={item.href}>
              <Link href={item.href}>
                <div className={cn(
                  "flex items-center space-x-3 px-4 py-3 rounded-lg font-medium transition-colors cursor-pointer",
                  location === item.href 
                    ? "bg-primary/10 text-primary" 
                    : "text-gray-600 hover:bg-gray-100"
                )}>
                  <i className={`${item.icon} w-5`}></i>
                  <span>{item.label}</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      
      {/* User Profile Section */}
      <div className="px-4 mt-auto">
        <div className="bg-gray-50 rounded-lg p-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
              <i className="fas fa-user text-white"></i>
            </div>
            <div>
              <p className="font-medium text-gray-900">Sarah Johnson</p>
              <p className="text-sm text-gray-500">Premium Plan</p>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
