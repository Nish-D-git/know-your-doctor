import { motion, useScroll, useSpring } from 'framer-motion';

/**
 * Razor-thin reading progress indicator across the top viewport edge.
 * Automatically respects prefers-reduced-motion via MotionConfig.
 */
export function ReadingProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX, transformOrigin: '0% 50%' }}
      className="no-print pointer-events-none fixed inset-x-0 top-0 z-50 h-[2.5px] bg-gradient-to-r from-navy-800 via-teal-500 to-teal-300"
    />
  );
}
