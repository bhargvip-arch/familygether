import {
  CalendarDays,
  CheckSquare,
  House,
  MessageCircle,
  Users,
} from "lucide-react";
import type { TabId } from "../App";

interface BottomNavProps {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
  unreadChat?: number;
}

const tabs: { id: TabId; label: string; icon: React.ElementType }[] = [
  { id: "home", label: "Home", icon: House },
  { id: "chat", label: "Chat", icon: MessageCircle },
  { id: "tasks", label: "Tasks", icon: CheckSquare },
  { id: "calendar", label: "Calendar", icon: CalendarDays },
  { id: "family", label: "Family", icon: Users },
];

export default function BottomNav({
  activeTab,
  onTabChange,
  unreadChat = 0,
}: BottomNavProps) {
  return (
    <nav
      className="fixed bottom-0 left-0 right-0 bg-card border-t border-border shadow-nav z-50"
      style={{ height: "72px" }}
    >
      <div className="max-w-[430px] mx-auto h-full flex items-center">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          const ocidMap: Record<TabId, string> = {
            home: "nav.home_tab",
            chat: "nav.chat_tab",
            tasks: "nav.tasks_tab",
            calendar: "nav.calendar_tab",
            family: "nav.family_tab",
          };
          const showBadge = tab.id === "chat" && !isActive && unreadChat > 0;
          return (
            <button
              type="button"
              key={tab.id}
              data-ocid={ocidMap[tab.id]}
              onClick={() => onTabChange(tab.id)}
              className={`flex-1 flex flex-col items-center justify-center gap-1 h-full transition-colors ${
                isActive
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <div className="relative">
                <Icon
                  size={22}
                  strokeWidth={isActive ? 2.5 : 1.8}
                  className={isActive ? "text-primary" : ""}
                />
                {showBadge && (
                  <span className="absolute -top-1.5 -right-1.5 min-w-[16px] h-4 px-0.5 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center leading-none">
                    {unreadChat > 99 ? "99+" : unreadChat}
                  </span>
                )}
              </div>
              <span
                className={`text-[11px] font-body font-medium ${
                  isActive ? "text-primary" : ""
                }`}
              >
                {tab.label}
              </span>
              {isActive && (
                <span className="absolute bottom-0 w-8 h-1 rounded-t-full bg-primary" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
