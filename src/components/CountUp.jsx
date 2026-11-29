import { useEffect, useRef, useState } from "react";
import { animate, useReducedMotion } from "motion/react";

/*
  Shows a number that counts up from 0 the first time it appears, then
  glides to new values when filters change. People who turn on
  "reduce motion" on their device just see the final number.
*/
export default function CountUp({ value, format }) {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(reduce ? value : 0);
  const previous = useRef(reduce ? value : 0);
  const firstRun = useRef(true);

  useEffect(() => {
    if (value == null) return;
    if (reduce) {
      setShown(value);
      previous.current = value;
      return;
    }
    const controls = animate(previous.current ?? 0, value, {
      duration: firstRun.current ? 1.1 : 0.45,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: setShown,
    });
    firstRun.current = false;
    previous.current = value;
    return () => controls.stop();
  }, [value, reduce]);

  return <span className="tabular-nums">{value == null ? "n/a" : format(shown)}</span>;
}
