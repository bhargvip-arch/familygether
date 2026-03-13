import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, Loader2, Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { Event } from "../backend.d";
import { useActor } from "../hooks/useActor";

const EVENT_TYPE_COLORS: Record<string, string> = {
  birthday: "bg-purple-100 text-purple-700 border-purple-200",
  school: "bg-blue-100 text-blue-700 border-blue-200",
  doctor: "bg-green-100 text-green-700 border-green-200",
  trip: "bg-orange-100 text-orange-700 border-orange-200",
  bill: "bg-red-100 text-red-700 border-red-200",
  anniversary: "bg-rose-100 text-rose-700 border-rose-200",
  special: "bg-yellow-100 text-yellow-700 border-yellow-200",
  holiday: "bg-teal-100 text-teal-700 border-teal-200",
  sports: "bg-lime-100 text-lime-700 border-lime-200",
  meeting: "bg-slate-100 text-slate-700 border-slate-200",
  other: "bg-neutral-100 text-neutral-700 border-neutral-200",
};

const EVENT_DOT_COLORS: Record<string, string> = {
  birthday: "bg-purple-500",
  school: "bg-blue-500",
  doctor: "bg-green-500",
  trip: "bg-orange-500",
  bill: "bg-red-500",
  anniversary: "bg-rose-500",
  special: "bg-yellow-500",
  holiday: "bg-teal-500",
  sports: "bg-lime-500",
  meeting: "bg-slate-500",
  other: "bg-neutral-500",
};

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export default function CalendarScreen() {
  const { actor, isFetching } = useActor();
  const qc = useQueryClient();
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    title: "",
    type: "school",
    date: "",
    description: "",
  });

  const { data: events, isLoading } = useQuery<Event[]>({
    queryKey: ["upcomingEvents"],
    queryFn: async () => (actor ? actor.getUpcomingEvents() : []),
    enabled: !!actor && !isFetching,
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("No actor");
      const ts = form.date
        ? BigInt(new Date(form.date).getTime()) * 1000000n
        : BigInt(Date.now()) * 1000000n;
      return actor.createEvent(
        form.title,
        form.type,
        form.description,
        ts,
        "me",
      );
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["upcomingEvents"] });
      toast.success("Event created!");
      setModalOpen(false);
      setForm({ title: "", type: "school", date: "", description: "" });
    },
    onError: () => toast.error("Failed to create event"),
  });

  const prevMonth = () => {
    if (month === 0) {
      setMonth(11);
      setYear((y) => y - 1);
    } else setMonth((m) => m - 1);
  };
  const nextMonth = () => {
    if (month === 11) {
      setMonth(0);
      setYear((y) => y + 1);
    } else setMonth((m) => m + 1);
  };

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: { key: string; day: number | null }[] = [
    ...Array(firstDay)
      .fill(null)
      .map((_: null, i: number) => ({ key: `empty-${i}`, day: null })),
    ...Array.from({ length: daysInMonth }, (_, i) => ({
      key: `day-${i + 1}`,
      day: i + 1,
    })),
  ];

  const eventsByDay: Record<number, Event[]> = {};
  for (const e of events || []) {
    const d = new Date(Number(e.date / 1000000n));
    if (d.getFullYear() === year && d.getMonth() === month) {
      const day = d.getDate();
      if (!eventsByDay[day]) eventsByDay[day] = [];
      eventsByDay[day].push(e);
    }
  }

  const monthEvents = (events || [])
    .filter((e) => {
      const d = new Date(Number(e.date / 1000000n));
      return d.getFullYear() === year && d.getMonth() === month;
    })
    .sort((a, b) => Number(a.date - b.date));

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-primary px-5 pt-12 pb-4 rounded-b-[24px] flex items-end justify-between">
        <h1 className="font-display text-2xl font-bold text-primary-foreground">
          Calendar
        </h1>
        <Button
          data-ocid="calendar.add_button"
          onClick={() => setModalOpen(true)}
          size="sm"
          className="rounded-full bg-white text-primary hover:bg-white/90 font-body font-semibold gap-1"
        >
          <Plus size={16} /> Add Event
        </Button>
      </div>

      <div className="px-4 mt-5">
        {/* Month navigation */}
        <div className="flex items-center justify-between mb-4">
          <button
            type="button"
            data-ocid="calendar.prev_button"
            onClick={prevMonth}
            className="w-10 h-10 rounded-full bg-muted flex items-center justify-center hover:bg-secondary transition-colors"
          >
            <ChevronLeft size={18} />
          </button>
          <h2 className="font-display font-bold text-lg text-foreground">
            {MONTHS[month]} {year}
          </h2>
          <button
            type="button"
            data-ocid="calendar.next_button"
            onClick={nextMonth}
            className="w-10 h-10 rounded-full bg-muted flex items-center justify-center hover:bg-secondary transition-colors"
          >
            <ChevronRight size={18} />
          </button>
        </div>

        {/* Day headers */}
        <div className="grid grid-cols-7 mb-2">
          {DAYS.map((d) => (
            <div
              key={d}
              className="text-center font-body text-xs font-semibold text-muted-foreground py-1"
            >
              {d}
            </div>
          ))}
        </div>

        {/* Calendar grid */}
        <div className="grid grid-cols-7 gap-0.5 bg-card rounded-2xl p-2 shadow-card border border-border">
          {cells.map(({ key, day }) => {
            const isToday =
              !!day &&
              day === today.getDate() &&
              month === today.getMonth() &&
              year === today.getFullYear();
            const dayEvents = day ? eventsByDay[day] || [] : [];
            return (
              <div
                key={key}
                className={`min-h-[48px] rounded-xl p-1 flex flex-col items-center ${
                  isToday ? "bg-primary/10" : ""
                }`}
              >
                {day && (
                  <>
                    <span
                      className={`font-body text-xs font-medium w-6 h-6 flex items-center justify-center rounded-full ${
                        isToday
                          ? "bg-primary text-primary-foreground"
                          : "text-foreground"
                      }`}
                    >
                      {day}
                    </span>
                    <div className="flex flex-wrap gap-0.5 justify-center mt-0.5">
                      {dayEvents.slice(0, 3).map((e) => (
                        <span
                          key={String(e.id)}
                          className={`w-1.5 h-1.5 rounded-full ${EVENT_DOT_COLORS[e.type] || "bg-gray-400"}`}
                        />
                      ))}
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>

        {/* Events list for month */}
        <div className="mt-5 pb-6">
          <h3 className="font-display font-semibold text-base text-foreground mb-3">
            Events This Month
          </h3>
          {isLoading ? (
            <div className="space-y-2">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-14 rounded-2xl" />
              ))}
            </div>
          ) : monthEvents.length === 0 ? (
            <div
              className="text-center py-8"
              data-ocid="calendar.event.empty_state"
            >
              <p className="text-3xl mb-2">📅</p>
              <p className="font-body text-muted-foreground text-sm">
                No events this month
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {monthEvents.map((e, i) => (
                <div
                  key={String(e.id)}
                  data-ocid={`calendar.event.item.${i + 1}`}
                  className={`flex items-center gap-3 p-3 rounded-2xl border ${
                    EVENT_TYPE_COLORS[e.type] ||
                    "bg-gray-50 text-gray-700 border-gray-200"
                  }`}
                >
                  <div className="flex-1 min-w-0">
                    <p className="font-body font-semibold text-sm truncate">
                      {e.title}
                    </p>
                    <p className="font-body text-xs opacity-70">
                      {new Date(Number(e.date / 1000000n)).toLocaleDateString(
                        "en-US",
                        {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        },
                      )}
                    </p>
                  </div>
                  <span className="font-body text-xs font-semibold uppercase opacity-60">
                    {e.type}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Add Event Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent
          data-ocid="calendar.add_modal"
          className="max-w-[90vw] rounded-2xl"
        >
          <DialogHeader>
            <DialogTitle className="font-display">Add Event</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label className="font-body text-sm">Title *</Label>
              <Input
                data-ocid="calendar.title_input"
                value={form.title}
                onChange={(e) =>
                  setForm((p) => ({ ...p, title: e.target.value }))
                }
                placeholder="Event title"
                className="mt-1 rounded-xl font-body"
              />
            </div>
            <div>
              <Label className="font-body text-sm">Type</Label>
              <Select
                value={form.type}
                onValueChange={(v) => setForm((p) => ({ ...p, type: v }))}
              >
                <SelectTrigger
                  data-ocid="calendar.type_select"
                  className="mt-1 rounded-xl font-body"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="birthday">🎂 Birthday</SelectItem>
                  <SelectItem value="school">🏫 School</SelectItem>
                  <SelectItem value="doctor">🏥 Doctor</SelectItem>
                  <SelectItem value="trip">✈️ Trip</SelectItem>
                  <SelectItem value="bill">💵 Bill</SelectItem>
                  <SelectItem value="anniversary">
                    💍 Wedding Anniversary
                  </SelectItem>
                  <SelectItem value="special">⭐ Special Day</SelectItem>
                  <SelectItem value="holiday">🎉 Holiday</SelectItem>
                  <SelectItem value="sports">⚽ Sports / Activity</SelectItem>
                  <SelectItem value="meeting">📋 Meeting</SelectItem>
                  <SelectItem value="other">📌 Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="font-body text-sm">Date</Label>
              <Input
                data-ocid="calendar.date_input"
                type="date"
                value={form.date}
                onChange={(e) =>
                  setForm((p) => ({ ...p, date: e.target.value }))
                }
                className="mt-1 rounded-xl font-body"
              />
            </div>
            <div>
              <Label className="font-body text-sm">Description</Label>
              <Textarea
                value={form.description}
                onChange={(e) =>
                  setForm((p) => ({ ...p, description: e.target.value }))
                }
                placeholder="Optional details…"
                className="mt-1 rounded-xl font-body resize-none"
                rows={2}
              />
            </div>
          </div>
          <DialogFooter className="mt-2">
            <Button
              variant="ghost"
              onClick={() => setModalOpen(false)}
              className="font-body rounded-xl"
            >
              Cancel
            </Button>
            <Button
              data-ocid="calendar.submit_button"
              onClick={() => createMutation.mutate()}
              disabled={!form.title || createMutation.isPending}
              className="rounded-xl font-body"
            >
              {createMutation.isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              Create Event
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
