"use client";

import { useCallback, useMemo, useState } from "react";
import type { ClientFilter } from "@/features/photos/lib/photo-api";
import type { SelectionInput } from "@/features/photos/schemas/gallery-query";

interface SelectionState {
  all: boolean;
  ids: Set<string>;
}

/**
 * Scalable selection: either explicit ids, or "all matching the filter" with exclusions,
 * so selecting thousands of photos never requires loading them all.
 */
export function useSelection(total: number) {
  const [state, setState] = useState<SelectionState>({ all: false, ids: new Set() });
  const count = state.all ? Math.max(0, total - state.ids.size) : state.ids.size;

  const isSelected = useCallback((id: string) => (state.all ? !state.ids.has(id) : state.ids.has(id)), [state]);
  const toggle = useCallback((id: string) => {
    setState((previous) => {
      const ids = new Set(previous.ids);
      if (ids.has(id)) ids.delete(id);
      else ids.add(id);
      return { all: previous.all, ids };
    });
  }, []);
  /** Select or deselect a group of photos (e.g. one day) in one tap. */
  const setMany = useCallback((ids: string[], selected: boolean) => {
    setState((previous) => {
      const next = new Set(previous.ids);
      // In "all" mode the set holds exclusions, so the meaning of add/remove flips.
      const add = previous.all ? !selected : selected;
      for (const id of ids) {
        if (add) next.add(id);
        else next.delete(id);
      }
      return { all: previous.all, ids: next };
    });
  }, []);
  const selectAll = useCallback(() => setState({ all: true, ids: new Set() }), []);
  const clear = useCallback(() => setState({ all: false, ids: new Set() }), []);

  const toRequest = useCallback(
    (filter: ClientFilter): SelectionInput | null => {
      if (count === 0) return null;
      if (state.all) return { all: true, filter, excludeIds: [...state.ids] };
      return { ids: [...state.ids] };
    },
    [count, state],
  );

  return useMemo(
    () => ({ count, active: count > 0, isSelected, toggle, setMany, selectAll, clear, toRequest }),
    [count, isSelected, toggle, setMany, selectAll, clear, toRequest],
  );
}

export type SelectionApi = ReturnType<typeof useSelection>;
