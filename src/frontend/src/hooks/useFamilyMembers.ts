import { useCallback, useEffect, useState } from "react";

export interface FamilyMember {
  name: string;
  role: string;
  emoji: string;
}

const STORAGE_KEY = "fg_family_members";

const DEFAULT_MEMBERS: FamilyMember[] = [
  { name: "Mom (Sarah)", role: "Parent", emoji: "👩" },
  { name: "Dad (Michael)", role: "Parent", emoji: "👨" },
  { name: "Grandma Rose", role: "Grandparent", emoji: "👵" },
  { name: "Jake", role: "Child", emoji: "👦" },
  { name: "Emily", role: "Child", emoji: "👧" },
];

function loadMembers(): FamilyMember[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as FamilyMember[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_MEMBERS));
  return DEFAULT_MEMBERS;
}

export function useFamilyMembers() {
  const [members, setMembers] = useState<FamilyMember[]>(loadMembers);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(members));
  }, [members]);

  const addMember = useCallback((name: string, role: string, emoji: string) => {
    setMembers((prev) => {
      if (prev.some((m) => m.name.toLowerCase() === name.toLowerCase()))
        return prev;
      return [...prev, { name, role, emoji }];
    });
  }, []);

  const removeMember = useCallback((name: string) => {
    setMembers((prev) => prev.filter((m) => m.name !== name));
  }, []);

  return { members, addMember, removeMember };
}
