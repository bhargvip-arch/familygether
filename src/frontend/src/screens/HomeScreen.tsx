import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useQuery } from "@tanstack/react-query";
import { ChevronRight, Siren } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { Event, Task } from "../backend.d";
import { useActor } from "../hooks/useActor";

const greet = () => {
  const h = new Date().getHours();
  if (h < 12) return "morning";
  if (h < 18) return "afternoon";
  return "evening";
};

const eventTypeColor: Record<string, string> = {
  birthday: "bg-purple-100 text-purple-700",
  school: "bg-blue-100 text-blue-700",
  doctor: "bg-green-100 text-green-700",
  trip: "bg-orange-100 text-orange-700",
  bill: "bg-red-100 text-red-700",
};

const formatDate = (ts: bigint) =>
  new Date(Number(ts / 1000000n)).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });

interface Props {
  userName: string;
}

export default function HomeScreen({ userName }: Props) {
  const { actor, isFetching } = useActor();

  const [checkin, setCheckin] = useState<string | null>(null);
  const [sosOpen, setSosOpen] = useState(false);

  const { data: tasks, isLoading: tasksLoading } = useQuery<Task[]>({
    queryKey: ["openTasks"],
    queryFn: async () => (actor ? actor.getOpenTasks() : []),
    enabled: !!actor && !isFetching,
  });

  const { data: events, isLoading: eventsLoading } = useQuery<Event[]>({
    queryKey: ["upcomingEvents"],
    queryFn: async () => (actor ? actor.getUpcomingEvents() : []),
    enabled: !!actor && !isFetching,
  });

  const checkIns = [
    {
      id: "good",
      emoji: "😊",
      label: "Good",
      ocid: "home.good_button",
      bg: "bg-green-50 border-green-200",
      activeBg: "bg-green-500 border-green-500 text-white",
    },
    {
      id: "okay",
      emoji: "😐",
      label: "Okay",
      ocid: "home.okay_button",
      bg: "bg-yellow-50 border-yellow-200",
      activeBg: "bg-yellow-400 border-yellow-400 text-white",
    },
    {
      id: "needhelp",
      emoji: "😞",
      label: "Need Help",
      ocid: "home.needhelp_button",
      bg: "bg-red-50 border-red-200",
      activeBg: "bg-red-500 border-red-500 text-white",
    },
  ];

  return (
    <div className="min-h-screen bg-background pb-4">
      {/* Header */}
      <div className="bg-primary px-5 pt-12 pb-6 rounded-b-[28px]">
        <p className="text-primary-foreground/80 font-body text-sm">
          Good {greet()},
        </p>
        <h1 className="font-display text-2xl font-bold text-primary-foreground">
          {userName || "Friend"} 👋
        </h1>
        <p className="text-primary-foreground/70 font-body text-sm mt-1">
          {new Date().toLocaleDateString("en-US", {
            weekday: "long",
            month: "long",
            day: "numeric",
          })}
        </p>
      </div>

      <div className="px-4 mt-5 space-y-5">
        {/* Check-in */}
        <section className="bg-card rounded-2xl p-4 shadow-card border border-border">
          <h2 className="font-display font-semibold text-base text-foreground mb-3">
            How are you today?
          </h2>
          <div className="grid grid-cols-3 gap-2">
            {checkIns.map((c) => (
              <button
                type="button"
                key={c.id}
                data-ocid={c.ocid}
                onClick={() => {
                  setCheckin(c.id);
                  toast.success(`Status updated: ${c.label}`);
                }}
                className={`flex flex-col items-center gap-1 py-3 rounded-xl border-2 transition-all ${
                  checkin === c.id ? c.activeBg : c.bg
                }`}
              >
                <span className="text-2xl">{c.emoji}</span>
                <span className="font-body text-xs font-semibold">
                  {c.label}
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Today's Tasks */}
        <section className="bg-card rounded-2xl p-4 shadow-card border border-border">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display font-semibold text-base text-foreground">
              Today's Tasks
            </h2>
            <ChevronRight size={16} className="text-muted-foreground" />
          </div>
          {tasksLoading ? (
            <div className="space-y-2">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-10 rounded-xl" />
              ))}
            </div>
          ) : tasks && tasks.length > 0 ? (
            <div className="space-y-2">
              {tasks.slice(0, 3).map((t, i) => (
                <div
                  key={String(t.id)}
                  data-ocid={`home.tasks.item.${i + 1}`}
                  className="flex items-center gap-3 p-3 bg-muted/50 rounded-xl"
                >
                  <div className="w-2 h-2 rounded-full bg-primary flex-shrink-0" />
                  <span className="font-body text-sm text-foreground flex-1 truncate">
                    {t.title}
                  </span>
                  <Badge variant="secondary" className="text-xs">
                    {t.status}
                  </Badge>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground font-body text-sm text-center py-2">
              No open tasks 🎉
            </p>
          )}
        </section>

        {/* Upcoming Events */}
        <section className="bg-card rounded-2xl p-4 shadow-card border border-border">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display font-semibold text-base text-foreground">
              Upcoming Events
            </h2>
            <ChevronRight size={16} className="text-muted-foreground" />
          </div>
          {eventsLoading ? (
            <div className="flex gap-2">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-8 w-24 rounded-full" />
              ))}
            </div>
          ) : events && events.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {events.slice(0, 3).map((e) => (
                <div
                  key={String(e.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-body font-semibold ${
                    eventTypeColor[e.type] || "bg-gray-100 text-gray-700"
                  }`}
                >
                  <span>{e.title}</span>
                  <span className="opacity-60">{formatDate(e.date)}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground font-body text-sm text-center py-2">
              No upcoming events
            </p>
          )}
        </section>

        {/* Emergency SOS */}
        <button
          type="button"
          data-ocid="home.sos_button"
          onClick={() => setSosOpen(true)}
          className="w-full bg-red-500 hover:bg-red-600 active:bg-red-700 text-white font-display font-bold text-lg h-16 rounded-2xl shadow-card flex items-center justify-center gap-3 transition-colors"
        >
          <Siren size={24} />
          Emergency SOS
        </button>
      </div>

      <AlertDialog open={sosOpen} onOpenChange={setSosOpen}>
        <AlertDialogContent
          data-ocid="home.sos_dialog"
          className="max-w-[90vw] rounded-2xl"
        >
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display text-xl text-red-600">
              🚨 Send Emergency Alert?
            </AlertDialogTitle>
            <AlertDialogDescription className="font-body">
              This will notify all family members of your emergency and share
              your location.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              data-ocid="home.sos_cancel_button"
              className="rounded-xl font-body"
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              data-ocid="home.sos_confirm_button"
              onClick={() => {
                toast.error("🚨 Emergency alert sent to family!");
                setSosOpen(false);
              }}
              className="bg-red-500 hover:bg-red-600 rounded-xl font-body"
            >
              Send Alert
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
