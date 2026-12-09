import { useEffect, useState } from "react";
import { motion } from "motion/react";

const ROLES = [
  "software developer",
  "systems administrator",
  "network engineer",
  "cybersecurity enthusiast",
  "automation tinkerer",
];

const TYPE_MS = 55;
const DELETE_MS = 30;
const HOLD_MS = 1800;

type TypeState = { index: number; chars: number; deleting: boolean };

// Starts with the first role fully typed so the server HTML is never empty.
export default function TypedRoles() {
  const [state, setState] = useState<TypeState>({
    index: 0,
    chars: ROLES[0].length,
    deleting: false,
  });
  const role = ROLES[state.index];

  useEffect(() => {
    const full = state.chars === role.length;
    const empty = state.chars === 0;
    const delay = !state.deleting && full ? HOLD_MS : state.deleting ? DELETE_MS : TYPE_MS;

    const timer = setTimeout(() => {
      setState((prev) => {
        if (!prev.deleting && full) return { ...prev, deleting: true };
        if (prev.deleting && empty) {
          return { index: (prev.index + 1) % ROLES.length, chars: 0, deleting: false };
        }
        return { ...prev, chars: prev.chars + (prev.deleting ? -1 : 1) };
      });
    }, delay);
    return () => clearTimeout(timer);
  }, [state, role.length]);

  return (
    <p className="font-mono text-sm text-muted-foreground sm:text-base" aria-label={`I am a ${ROLES.join(", ")}`}>
      <span className="text-primary">&gt;</span> dennis --is{" "}
      <span className="text-foreground" aria-hidden>
        {role.slice(0, state.chars)}
      </span>
      <motion.span
        aria-hidden
        className="ml-0.5 inline-block h-4 w-2 translate-y-0.5 bg-primary"
        animate={{ opacity: [1, 0, 1] }}
        transition={{ duration: 0.9, repeat: Infinity }}
      />
    </p>
  );
}
