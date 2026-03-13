import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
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
import { Loader2, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { Task } from "../backend.d";
import { useActor } from "../hooks/useActor";
import { useFamilyMembers } from "../hooks/useFamilyMembers";

type FilterTab = "all" | "open" | "completed";

export default function TasksScreen() {
  const { actor, isFetching } = useActor();
  const qc = useQueryClient();
  const { members } = useFamilyMembers();
  const [filter, setFilter] = useState<FilterTab>("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    title: "",
    description: "",
    assignedTo: "",
    deadline: "",
  });

  const assignOptions = [
    ...members.map((m) => ({ value: m.name, label: `${m.emoji} ${m.name}` })),
    { value: "Everyone", label: "👨‍👩‍👧‍👦 Everyone" },
  ];

  const { data: allTasks, isLoading } = useQuery<Task[]>({
    queryKey: ["allTasks"],
    queryFn: async () => (actor ? actor.getAllTasks() : []),
    enabled: !!actor && !isFetching,
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("No actor");
      const deadline = form.deadline
        ? BigInt(new Date(form.deadline).getTime()) * 1000000n
        : BigInt(Date.now()) * 1000000n;
      return actor.createTask(
        form.title,
        form.assignedTo,
        form.description,
        deadline,
        "me",
      );
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["allTasks"] });
      qc.invalidateQueries({ queryKey: ["openTasks"] });
      toast.success("Task created!");
      setModalOpen(false);
      setForm({ title: "", description: "", assignedTo: "", deadline: "" });
    },
    onError: () => toast.error("Failed to create task"),
  });

  const completeMutation = useMutation({
    mutationFn: (id: bigint) => {
      if (!actor) throw new Error();
      return actor.completeTask(id);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["allTasks"] });
      qc.invalidateQueries({ queryKey: ["openTasks"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: bigint) => {
      if (!actor) throw new Error();
      return actor.deleteTask(id);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["allTasks"] });
      qc.invalidateQueries({ queryKey: ["openTasks"] });
      toast.success("Task deleted");
    },
  });

  const filtered = (allTasks || []).filter((t) => {
    if (filter === "open") return t.status !== "completed";
    if (filter === "completed") return t.status === "completed";
    return true;
  });

  const FILTER_TABS: { id: FilterTab; label: string; ocid: string }[] = [
    { id: "all", label: "All", ocid: "tasks.all_tab" },
    { id: "open", label: "Open", ocid: "tasks.open_tab" },
    { id: "completed", label: "Completed", ocid: "tasks.completed_tab" },
  ];

  const formatDeadline = (ts: bigint) =>
    ts > 0n
      ? new Date(Number(ts / 1000000n)).toLocaleDateString()
      : "No deadline";

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-primary px-5 pt-12 pb-4 rounded-b-[24px] flex items-end justify-between">
        <h1 className="font-display text-2xl font-bold text-primary-foreground">
          Tasks
        </h1>
        <Button
          data-ocid="tasks.add_button"
          onClick={() => setModalOpen(true)}
          size="sm"
          className="rounded-full bg-white text-primary hover:bg-white/90 font-body font-semibold gap-1"
        >
          <Plus size={16} /> Add Task
        </Button>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 px-4 py-3">
        {FILTER_TABS.map((tab) => (
          <button
            type="button"
            key={tab.id}
            data-ocid={tab.ocid}
            onClick={() => setFilter(tab.id)}
            className={`px-4 py-2 rounded-full text-sm font-body font-medium transition-colors ${
              filter === tab.id
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Task list */}
      <div className="px-4 space-y-3 pb-6">
        {isLoading ? (
          [1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-20 rounded-2xl" />
          ))
        ) : filtered.length === 0 ? (
          <div className="text-center py-12" data-ocid="tasks.empty_state">
            <p className="text-4xl mb-3">✅</p>
            <p className="font-body text-muted-foreground">No tasks here</p>
          </div>
        ) : (
          filtered.map((task, i) => (
            <div
              key={String(task.id)}
              data-ocid={`tasks.item.${i + 1}`}
              className="bg-card border border-border rounded-2xl p-4 shadow-card"
            >
              <div className="flex items-start gap-3">
                <Checkbox
                  data-ocid={`tasks.checkbox.${i + 1}`}
                  checked={task.status === "completed"}
                  onCheckedChange={() => completeMutation.mutate(task.id)}
                  className="mt-0.5"
                />
                <div className="flex-1 min-w-0">
                  <p
                    className={`font-body font-semibold text-sm ${
                      task.status === "completed"
                        ? "line-through text-muted-foreground"
                        : "text-foreground"
                    }`}
                  >
                    {task.title}
                  </p>
                  {task.assignedTo && (
                    <p className="font-body text-xs text-muted-foreground mt-0.5">
                      → {task.assignedTo}
                    </p>
                  )}
                  <p className="font-body text-xs text-muted-foreground mt-1">
                    📅 {formatDeadline(task.deadline)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge
                    variant={
                      task.status === "completed" ? "secondary" : "default"
                    }
                    className="text-xs"
                  >
                    {task.status}
                  </Badge>
                  <button
                    type="button"
                    data-ocid={`tasks.delete_button.${i + 1}`}
                    onClick={() => deleteMutation.mutate(task.id)}
                    className="text-muted-foreground hover:text-destructive transition-colors p-1"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add Task Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent
          data-ocid="tasks.add_modal"
          className="max-w-[90vw] rounded-2xl"
        >
          <DialogHeader>
            <DialogTitle className="font-display">Add New Task</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label className="font-body text-sm">Title *</Label>
              <Input
                data-ocid="tasks.title_input"
                value={form.title}
                onChange={(e) =>
                  setForm((p) => ({ ...p, title: e.target.value }))
                }
                placeholder="Task title"
                className="mt-1 rounded-xl font-body"
              />
            </div>
            <div>
              <Label className="font-body text-sm">Description</Label>
              <Textarea
                data-ocid="tasks.description_textarea"
                value={form.description}
                onChange={(e) =>
                  setForm((p) => ({ ...p, description: e.target.value }))
                }
                placeholder="Add details…"
                className="mt-1 rounded-xl font-body resize-none"
                rows={3}
              />
            </div>
            <div>
              <Label className="font-body text-sm">Assign To</Label>
              <Select
                value={form.assignedTo}
                onValueChange={(val) =>
                  setForm((p) => ({ ...p, assignedTo: val }))
                }
              >
                <SelectTrigger
                  data-ocid="tasks.assign_select"
                  className="mt-1 rounded-xl font-body"
                >
                  <SelectValue placeholder="Select family member" />
                </SelectTrigger>
                <SelectContent>
                  {assignOptions.map((m) => (
                    <SelectItem
                      key={m.value}
                      value={m.value}
                      className="font-body"
                    >
                      {m.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="font-body text-sm">Deadline</Label>
              <Input
                data-ocid="tasks.deadline_input"
                type="date"
                value={form.deadline}
                onChange={(e) =>
                  setForm((p) => ({ ...p, deadline: e.target.value }))
                }
                className="mt-1 rounded-xl font-body"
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
              data-ocid="tasks.submit_button"
              onClick={() => createMutation.mutate()}
              disabled={!form.title || createMutation.isPending}
              className="rounded-xl font-body"
            >
              {createMutation.isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              Create Task
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
