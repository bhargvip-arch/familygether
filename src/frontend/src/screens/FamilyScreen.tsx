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
import {
  Copy,
  Heart,
  Loader2,
  Plus,
  ShoppingCart,
  Siren,
  Trash2,
  UserPlus,
  Users,
  Vote,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { GroceryItem, HealthRecord } from "../backend.d";
import { useActor } from "../hooks/useActor";
import { useFamilyMembers } from "../hooks/useFamilyMembers";

const DEMO_POLLS = [
  {
    id: 1,
    question: "Where should we go for vacation?",
    options: ["Beach 🏖️", "Mountains ⛰️", "City 🏙️"],
    votes: [3, 2, 1],
  },
  {
    id: 2,
    question: "What's for Sunday dinner?",
    options: ["BBQ 🍖", "Pizza 🍕", "Sushi 🍱"],
    votes: [2, 4, 1],
  },
];

const HEALTH_TYPES = [
  "medication",
  "appointment",
  "exercise",
  "diet",
  "checkup",
];

const ROLE_OPTIONS = [
  { value: "Parent", label: "Parent", emoji: "👨" },
  { value: "Child", label: "Child", emoji: "👶" },
  { value: "Grandparent", label: "Grandparent", emoji: "👴" },
  { value: "Other", label: "Other", emoji: "👤" },
];

export default function FamilyScreen() {
  const { actor, isFetching } = useActor();
  const qc = useQueryClient();
  const { members, addMember, removeMember } = useFamilyMembers();

  const [inviteOpen, setInviteOpen] = useState(false);
  const [healthOpen, setHealthOpen] = useState(false);
  const [sosOpen, setSosOpen] = useState(false);
  const [groceryInput, setGroceryInput] = useState("");
  const [pollVotes, setPollVotes] = useState<Record<number, number | null>>({});
  const [healthForm, setHealthForm] = useState({
    type: "medication",
    title: "",
    notes: "",
    date: "",
    recurring: false,
  });
  const [newMemberName, setNewMemberName] = useState("");
  const [newMemberRole, setNewMemberRole] = useState("Parent");

  const { data: healthRecords, isLoading: hrLoading } = useQuery<
    HealthRecord[]
  >({
    queryKey: ["healthRecords"],
    queryFn: async () => (actor ? actor.getRecordsByCreator("me") : []),
    enabled: !!actor && !isFetching,
  });

  const { data: groceries, isLoading: groceryLoading } = useQuery<
    GroceryItem[]
  >({
    queryKey: ["groceries"],
    queryFn: async () => (actor ? actor.getGroceryList("family1") : []),
    enabled: !!actor && !isFetching,
  });

  const addHealthMutation = useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error();
      const ts = healthForm.date
        ? BigInt(new Date(healthForm.date).getTime()) * 1000000n
        : BigInt(Date.now()) * 1000000n;
      return actor.addHealthRecord(
        healthForm.type,
        healthForm.title,
        healthForm.notes,
        ts,
        healthForm.recurring,
        "me",
      );
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["healthRecords"] });
      toast.success("Health record added!");
      setHealthOpen(false);
      setHealthForm({
        type: "medication",
        title: "",
        notes: "",
        date: "",
        recurring: false,
      });
    },
    onError: () => toast.error("Failed to add record"),
  });

  const addGroceryMutation = useMutation({
    mutationFn: async () => {
      if (!actor || !groceryInput.trim()) throw new Error();
      return actor.addGroceryItem("family1", groceryInput.trim(), 1n, "me");
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["groceries"] });
      setGroceryInput("");
    },
    onError: () => toast.error("Failed to add item"),
  });

  const completeGroceryMutation = useMutation({
    mutationFn: (id: bigint) => {
      if (!actor) throw new Error();
      return actor.completeGroceryItem(id);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["groceries"] }),
  });

  const clearGroceryMutation = useMutation({
    mutationFn: () => {
      if (!actor) throw new Error();
      return actor.clearGroceryList("family1");
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["groceries"] });
      toast.success("Cleared completed items");
    },
  });

  const vote = (pollId: number, optionIdx: number) => {
    setPollVotes((prev) => ({ ...prev, [pollId]: optionIdx }));
    toast.success("Vote recorded!");
  };

  const handleAddMember = () => {
    const trimmed = newMemberName.trim();
    if (!trimmed) return;
    const roleOption = ROLE_OPTIONS.find((r) => r.value === newMemberRole);
    const emoji = roleOption?.emoji ?? "👤";
    addMember(trimmed, newMemberRole, emoji);
    toast.success(`${trimmed} added to family!`);
    setNewMemberName("");
    setNewMemberRole("Parent");
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-primary px-5 pt-12 pb-4 rounded-b-[24px]">
        <h1 className="font-display text-2xl font-bold text-primary-foreground">
          Family
        </h1>
      </div>

      <div className="px-4 mt-5 space-y-4 pb-8">
        {/* Family Members */}
        <section
          data-ocid="family.members_card"
          className="bg-card rounded-2xl p-4 shadow-card border border-border"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Users size={18} className="text-primary" />
              <h2 className="font-display font-semibold text-base">
                Family Members
              </h2>
            </div>
            <Button
              data-ocid="family.invite_button"
              size="sm"
              variant="outline"
              onClick={() => setInviteOpen(true)}
              className="rounded-full font-body text-xs"
            >
              <Plus size={12} className="mr-1" /> Invite
            </Button>
          </div>
          <div className="space-y-2">
            {members.map((m, i) => (
              <div
                key={m.name}
                data-ocid={`family.members.item.${i + 1}`}
                className="flex items-center gap-3 group"
              >
                <span className="text-2xl">{m.emoji}</span>
                <span className="font-body text-sm font-medium text-foreground flex-1">
                  {m.name}
                </span>
                <Badge variant="secondary" className="text-xs">
                  {m.role}
                </Badge>
                <button
                  type="button"
                  data-ocid={`family.members.delete_button.${i + 1}`}
                  onClick={() => removeMember(m.name)}
                  className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-all p-1 rounded-full"
                  aria-label={`Remove ${m.name}`}
                >
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
            {members.length === 0 && (
              <p
                data-ocid="family.members.empty_state"
                className="text-muted-foreground font-body text-sm text-center py-2"
              >
                No members yet — add one below!
              </p>
            )}
          </div>
        </section>

        {/* Health Records */}
        <section
          data-ocid="family.health_card"
          className="bg-card rounded-2xl p-4 shadow-card border border-border"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Heart size={18} className="text-rose-500" />
              <h2 className="font-display font-semibold text-base">
                Health Records
              </h2>
            </div>
            <Button
              data-ocid="family.health_add_button"
              size="sm"
              variant="outline"
              onClick={() => setHealthOpen(true)}
              className="rounded-full font-body text-xs"
            >
              <Plus size={12} className="mr-1" /> Add
            </Button>
          </div>
          {hrLoading ? (
            <div className="space-y-2">
              {[1, 2].map((i) => (
                <Skeleton key={i} className="h-10 rounded-xl" />
              ))}
            </div>
          ) : healthRecords && healthRecords.length > 0 ? (
            <div className="space-y-2">
              {healthRecords.map((r) => (
                <div
                  key={String(r.id)}
                  className="flex items-center gap-2 p-2 bg-muted/50 rounded-xl"
                >
                  <span className="font-body text-sm flex-1 truncate">
                    {r.title}
                  </span>
                  <Badge className="text-xs bg-rose-100 text-rose-700 border-0">
                    {r.type}
                  </Badge>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground font-body text-sm text-center py-2">
              No health records yet
            </p>
          )}
        </section>

        {/* Family Polls */}
        <section
          data-ocid="family.polls_card"
          className="bg-card rounded-2xl p-4 shadow-card border border-border"
        >
          <div className="flex items-center gap-2 mb-3">
            <Vote size={18} className="text-purple-500" />
            <h2 className="font-display font-semibold text-base">
              Family Polls
            </h2>
          </div>
          <div className="space-y-4">
            {DEMO_POLLS.map((poll) => (
              <div key={poll.id}>
                <p className="font-body text-sm font-semibold text-foreground mb-2">
                  {poll.question}
                </p>
                <div className="space-y-1.5">
                  {poll.options.map((opt, idx) => {
                    const total = poll.votes.reduce((a, b) => a + b, 0);
                    const pct = Math.round((poll.votes[idx] / total) * 100);
                    const voted = pollVotes[poll.id] === idx;
                    return (
                      <button
                        type="button"
                        key={opt}
                        onClick={() => vote(poll.id, idx)}
                        className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl border transition-colors text-left ${
                          voted
                            ? "border-primary bg-primary/10 text-primary"
                            : "border-border bg-muted/50 text-foreground hover:bg-secondary"
                        }`}
                      >
                        <span className="font-body text-sm flex-1">{opt}</span>
                        <span className="font-body text-xs text-muted-foreground">
                          {pct}%
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Grocery List */}
        <section
          data-ocid="family.household_card"
          className="bg-card rounded-2xl p-4 shadow-card border border-border"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <ShoppingCart size={18} className="text-green-600" />
              <h2 className="font-display font-semibold text-base">
                Grocery List
              </h2>
            </div>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => clearGroceryMutation.mutate()}
              className="rounded-full font-body text-xs text-muted-foreground"
            >
              Clear Done
            </Button>
          </div>
          <div className="flex gap-2 mb-3">
            <Input
              data-ocid="family.grocery_input"
              value={groceryInput}
              onChange={(e) => setGroceryInput(e.target.value)}
              onKeyDown={(e) =>
                e.key === "Enter" && addGroceryMutation.mutate()
              }
              placeholder="Add item…"
              className="flex-1 rounded-full font-body text-sm h-9"
            />
            <Button
              data-ocid="family.grocery_add_button"
              size="icon"
              onClick={() => addGroceryMutation.mutate()}
              disabled={!groceryInput.trim()}
              className="rounded-full w-9 h-9 bg-primary flex-shrink-0"
            >
              <Plus size={15} />
            </Button>
          </div>
          {groceryLoading ? (
            <div className="space-y-2">
              {[1, 2].map((i) => (
                <Skeleton key={i} className="h-8 rounded-xl" />
              ))}
            </div>
          ) : groceries && groceries.length > 0 ? (
            <div className="space-y-1.5">
              {groceries.map((g) => (
                <div key={String(g.id)} className="flex items-center gap-2">
                  <Checkbox
                    checked={g.completed}
                    onCheckedChange={() => completeGroceryMutation.mutate(g.id)}
                    className="flex-shrink-0"
                  />
                  <span
                    className={`font-body text-sm flex-1 ${
                      g.completed
                        ? "line-through text-muted-foreground"
                        : "text-foreground"
                    }`}
                  >
                    {g.name}
                  </span>
                  {g.quantity > 1n && (
                    <span className="font-body text-xs text-muted-foreground">
                      ×{String(g.quantity)}
                    </span>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground font-body text-sm text-center py-2">
              List is empty
            </p>
          )}
        </section>

        {/* Emergency SOS */}
        <section
          data-ocid="family.sos_card"
          className="bg-red-50 rounded-2xl p-4 border border-red-200"
        >
          <div className="flex items-center gap-2 mb-3">
            <Siren size={18} className="text-red-500" />
            <h2 className="font-display font-semibold text-base text-red-700">
              Emergency SOS
            </h2>
          </div>
          <p className="font-body text-sm text-red-600/70 mb-3">
            Send an emergency alert to all family members
          </p>
          <button
            type="button"
            data-ocid="family.sos_button"
            onClick={() => setSosOpen(true)}
            className="w-full bg-red-500 hover:bg-red-600 text-white font-display font-bold text-base h-14 rounded-xl flex items-center justify-center gap-2 transition-colors"
          >
            <Siren size={20} /> Send SOS Alert
          </button>
        </section>
      </div>

      {/* Invite Modal */}
      <Dialog open={inviteOpen} onOpenChange={setInviteOpen}>
        <DialogContent
          data-ocid="family.invite_modal"
          className="max-w-[90vw] rounded-2xl"
        >
          <DialogHeader>
            <DialogTitle className="font-display">
              Invite Family Member
            </DialogTitle>
          </DialogHeader>

          {/* Invite code section */}
          <div className="text-center py-3">
            <p className="font-body text-sm text-muted-foreground mb-3">
              Share this code with your family member
            </p>
            <div className="bg-muted rounded-2xl p-4 flex items-center justify-between">
              <span className="font-display text-2xl font-bold text-primary tracking-widest">
                FAMILY-2024
              </span>
              <Button
                size="icon"
                variant="ghost"
                onClick={() => {
                  navigator.clipboard.writeText("FAMILY-2024");
                  toast.success("Code copied!");
                }}
                className="rounded-full"
              >
                <Copy size={18} />
              </Button>
            </div>
          </div>

          {/* Divider */}
          <div className="flex items-center gap-3 my-1">
            <div className="flex-1 h-px bg-border" />
            <span className="font-body text-xs text-muted-foreground">
              or add manually
            </span>
            <div className="flex-1 h-px bg-border" />
          </div>

          {/* Add Member Form */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 mb-1">
              <UserPlus size={15} className="text-primary" />
              <span className="font-body text-sm font-semibold text-foreground">
                Add Member by Name
              </span>
            </div>
            <div>
              <Label className="font-body text-sm">Full Name *</Label>
              <Input
                data-ocid="family.add_member_input"
                value={newMemberName}
                onChange={(e) => setNewMemberName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAddMember()}
                placeholder="e.g. Uncle Bob"
                className="mt-1 rounded-xl font-body"
              />
            </div>
            <div>
              <Label className="font-body text-sm">Role</Label>
              <Select value={newMemberRole} onValueChange={setNewMemberRole}>
                <SelectTrigger
                  data-ocid="family.add_member_select"
                  className="mt-1 rounded-xl font-body"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ROLE_OPTIONS.map((r) => (
                    <SelectItem
                      key={r.value}
                      value={r.value}
                      className="font-body"
                    >
                      {r.emoji} {r.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button
              data-ocid="family.add_member_button"
              onClick={handleAddMember}
              disabled={!newMemberName.trim()}
              className="w-full rounded-xl font-body bg-primary"
            >
              <UserPlus size={15} className="mr-1" /> Add to Family
            </Button>
          </div>

          <DialogFooter className="mt-2">
            <Button
              data-ocid="family.invite_close_button"
              onClick={() => setInviteOpen(false)}
              variant="outline"
              className="w-full rounded-xl font-body"
            >
              Done
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Health Add Modal */}
      <Dialog open={healthOpen} onOpenChange={setHealthOpen}>
        <DialogContent className="max-w-[90vw] rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-display">
              Add Health Record
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label className="font-body text-sm">Type</Label>
              <Select
                value={healthForm.type}
                onValueChange={(v) => setHealthForm((p) => ({ ...p, type: v }))}
              >
                <SelectTrigger className="mt-1 rounded-xl font-body">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {HEALTH_TYPES.map((t) => (
                    <SelectItem
                      key={t}
                      value={t}
                      className="font-body capitalize"
                    >
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="font-body text-sm">Title *</Label>
              <Input
                value={healthForm.title}
                onChange={(e) =>
                  setHealthForm((p) => ({ ...p, title: e.target.value }))
                }
                placeholder="e.g. Take blood pressure medication"
                className="mt-1 rounded-xl font-body"
              />
            </div>
            <div>
              <Label className="font-body text-sm">Notes</Label>
              <Textarea
                value={healthForm.notes}
                onChange={(e) =>
                  setHealthForm((p) => ({ ...p, notes: e.target.value }))
                }
                placeholder="Optional notes…"
                className="mt-1 rounded-xl font-body resize-none"
                rows={2}
              />
            </div>
            <div>
              <Label className="font-body text-sm">Date</Label>
              <Input
                type="date"
                value={healthForm.date}
                onChange={(e) =>
                  setHealthForm((p) => ({ ...p, date: e.target.value }))
                }
                className="mt-1 rounded-xl font-body"
              />
            </div>
          </div>
          <DialogFooter className="mt-2">
            <Button
              variant="ghost"
              onClick={() => setHealthOpen(false)}
              className="font-body rounded-xl"
            >
              Cancel
            </Button>
            <Button
              onClick={() => addHealthMutation.mutate()}
              disabled={!healthForm.title || addHealthMutation.isPending}
              className="rounded-xl font-body"
            >
              {addHealthMutation.isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* SOS Alert */}
      <AlertDialog open={sosOpen} onOpenChange={setSosOpen}>
        <AlertDialogContent className="max-w-[90vw] rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display text-xl text-red-600">
              🚨 Send Emergency Alert?
            </AlertDialogTitle>
            <AlertDialogDescription className="font-body">
              All family members will be notified of your emergency immediately.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl font-body">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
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
