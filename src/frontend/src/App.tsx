import { Toaster } from "@/components/ui/sonner";
import type React from "react";
import { useEffect, useRef, useState } from "react";
import BottomNav from "./components/BottomNav";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import AuthScreen from "./screens/AuthScreen";
import CalendarScreen from "./screens/CalendarScreen";
import ChatScreen from "./screens/ChatScreen";
import FamilyScreen from "./screens/FamilyScreen";
import HomeScreen from "./screens/HomeScreen";
import TasksScreen from "./screens/TasksScreen";

export type TabId = "home" | "chat" | "tasks" | "calendar" | "family";

export default function App() {
  const { identity, isInitializing } = useInternetIdentity();
  const [activeTab, setActiveTab] = useState<TabId>("home");
  const [userName, setUserName] = useState<string>("");
  const [unreadChat, setUnreadChat] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem("fg_username");
    if (stored) setUserName(stored);
  }, []);

  useEffect(() => {
    if (identity) {
      const principal = identity.getPrincipal().toString();
      const stored = localStorage.getItem("fg_username");
      if (!stored) {
        const shortId = principal.slice(0, 8);
        const name = `User ${shortId}`;
        localStorage.setItem("fg_username", name);
        setUserName(name);
      } else {
        setUserName(stored);
      }
    }
  }, [identity]);

  // Simulate incoming messages when away from chat
  useEffect(() => {
    if (activeTab !== "chat") {
      timerRef.current = setInterval(() => {
        setUnreadChat((prev) => prev + 1);
      }, 8000);
    } else {
      setUnreadChat(0);
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [activeTab]);

  const handleTabChange = (tab: TabId) => {
    if (tab === "chat") setUnreadChat(0);
    setActiveTab(tab);
  };

  if (isInitializing) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-full border-4 border-primary border-t-transparent animate-spin" />
          <p className="text-muted-foreground text-sm font-body">
            Loading FamilyGether…
          </p>
        </div>
      </div>
    );
  }

  if (!identity) {
    return (
      <>
        <AuthScreen />
        <Toaster />
      </>
    );
  }

  const screens: Record<TabId, React.ReactElement> = {
    home: <HomeScreen userName={userName} />,
    chat: <ChatScreen onUnreadChange={setUnreadChat} />,
    tasks: <TasksScreen />,
    calendar: <CalendarScreen />,
    family: <FamilyScreen />,
  };

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <div className="flex-1 overflow-y-auto" style={{ paddingBottom: "72px" }}>
        <div className="max-w-[430px] mx-auto">{screens[activeTab]}</div>
      </div>
      <BottomNav
        activeTab={activeTab}
        onTabChange={handleTabChange}
        unreadChat={unreadChat}
      />
      <Toaster />
    </div>
  );
}
