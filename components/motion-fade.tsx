"use client"

import * as React from "react"
import { motion, useReducedMotion } from "motion/react"

export function MotionFade({
  children,
  delay = 0,
  className,
}: {
  children: React.ReactNode
  delay?: number
  className?: string
}) {
  const prefersReducedMotion = useReducedMotion()

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={
        prefersReducedMotion
          ? { duration: 0 }
          : { duration: 0.35, delay, ease: "easeOut" }
      }
      className={className}
    >
      {children}
    </motion.div>
  )
}
