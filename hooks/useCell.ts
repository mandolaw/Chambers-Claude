"use client";
import { useCallback, useEffect, useState } from "react";

export type CellMember = { id: string; name: string; email: string; checkedIn: boolean };
export type CellPost = {
  id: string;
  author: string;
  authorId: string;
  text: string;
  type: string;
  createdAt: string;
  marks: { cross: number; flame: number };
  myMark: string | null;
};
export type Cell = { id: string; name: string; inviteCode: string };

// Fetches and mutates the current user's real, shared Cell — replaces the
// old per-device localStorage "brothers" array with server-backed state
// that every member of the Cell actually sees.
export function useCell(enabled: boolean) {
  const [cell, setCell] = useState<Cell | null>(null);
  const [members, setMembers] = useState<CellMember[]>([]);
  const [posts, setPosts] = useState<CellPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [loaded, setLoaded] = useState(false); // true once the server has answered, so a failed load never looks like "no cell"
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!enabled) {
      setLoading(false);
      return;
    }
    try {
      const res = await fetch("/api/cells/mine");
      if (!res.ok) throw new Error("Could not load your cell.");
      const data = await res.json();
      setCell(data.cell);
      setMembers(data.members || []);
      setPosts(data.posts || []);
      setLoaded(true);
      setError(null);
    } catch (e: any) {
      setError("Can't reach your Cell right now.");
    } finally {
      setLoading(false);
    }
  }, [enabled]);

  useEffect(() => {
    refresh();
    if (!enabled) return;
    // Keep the feed current while the tab is open and visible
    const tick = () => { if (document.visibilityState === "visible") refresh(); };
    const id = setInterval(tick, 20000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [refresh, enabled]);

  const createCell = useCallback(
    async (name: string) => {
      const res = await fetch("/api/cells", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not create cell.");
      await refresh();
      return data.cell as Cell;
    },
    [refresh]
  );

  const joinCell = useCallback(
    async (code: string) => {
      const res = await fetch("/api/cells/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not join cell.");
      await refresh();
      return data.cell as Cell;
    },
    [refresh]
  );

  // These return true only when the server confirmed the action
  const checkIn = useCallback(async () => {
    if (!cell) return false;
    const ok = await fetch(`/api/cells/${cell.id}/checkin`, { method: "POST" }).then((r) => r.ok, () => false);
    await refresh();
    return ok;
  }, [cell, refresh]);

  const addPost = useCallback(
    async (text: string, type: string = "prayer") => {
      if (!cell) return false;
      try {
        const res = await fetch(`/api/cells/${cell.id}/posts`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text, type }),
        });
        if (!res.ok) return false;
        const data = await res.json();
        setPosts((p) => [data.post, ...p.filter((x) => x.id !== data.post.id)]);
        return true;
      } catch {
        return false;
      }
    },
    [cell]
  );

  const react = useCallback(async (postId: string, kind: "cross" | "flame") => {
    try {
      const res = await fetch(`/api/posts/${postId}/react`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind }),
      });
      if (!res.ok) return false;
      const data = await res.json();
      setPosts((prev) => prev.map((p) => (p.id === postId ? { ...p, marks: data.marks, myMark: data.myMark } : p)));
      return true;
    } catch {
      return false;
    }
  }, []);

  const leaveCell = useCallback(async () => {
    if (!cell) return false;
    const ok = await fetch(`/api/cells/${cell.id}/leave`, { method: "POST" }).then((r) => r.ok, () => false);
    await refresh();
    return ok;
  }, [cell, refresh]);

  return { cell, members, posts, loading, loaded, error, createCell, joinCell, checkIn, addPost, react, leaveCell, refresh };
}
