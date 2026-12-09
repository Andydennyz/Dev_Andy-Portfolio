import { motion, type HTMLMotionProps } from "motion/react";

type RevealProps = HTMLMotionProps<"div"> & {
  delay?: number;
  /** Above-the-fold content: slide in only, never start invisible. */
  visible?: boolean;
};

const EASE = [0.22, 1, 0.36, 1] as const;

/** Fade-and-rise entrance for content as it scrolls into view. */
export default function Reveal({
  delay = 0,
  visible = false,
  children,
  ...props
}: RevealProps) {
  if (visible) {
    return (
      <motion.div
        initial={{ y: 24 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.7, delay, ease: EASE }}
        {...props}
      >
        {children}
      </motion.div>
    );
  }
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.6, delay, ease: EASE }}
      {...props}
    >
      {children}
    </motion.div>
  );
}
