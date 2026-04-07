import React, { useState } from "react";
import { motion } from "motion/react";
import { X } from "lucide-react";
import { getNextZIndex } from "../../utils/zIndex";

type PanelProps = {
  children: React.ReactNode;
  className?: string;
  position?: "bottom-or-side" | "full" | "floating";
};

export function Panel({
  children,
  className = "",
  position = "bottom-or-side",
}: PanelProps) {
  const [zIndex] = useState(() => getNextZIndex());

  const getBaseClass = () => {
    switch (position) {
      case "full":
        return "absolute inset-0 bg-white flex flex-col md:flex-row";
      case "floating":
        return "absolute bottom-4 left-4 right-16 md:bottom-6 md:left-6 md:right-auto md:w-96 max-h-[80vh] flex flex-col bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl border border-stone-200 overflow-hidden";
      case "bottom-or-side":
      default:
        return "absolute bottom-0 left-0 right-0 bg-white rounded-t-3xl shadow-[0_-10px_40px_rgba(0,0,0,0.1)] md:top-0 md:bottom-auto md:w-96 md:h-full md:rounded-none md:shadow-[10px_0_40px_rgba(0,0,0,0.1)] flex flex-col max-h-[85vh] md:max-h-none";
    }
  };

  const getAnimation = (): any => {
    if (position === "floating") {
      return {
        initial: { opacity: 0, y: 20, scale: 0.95 },
        animate: { opacity: 1, y: 0, scale: 1 },
        exit: { opacity: 0, y: 20, scale: 0.95 },
        transition: { duration: 0.2 },
      };
    }
    return {
      initial: { opacity: 0, y: "100%" },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: "100%" },
      transition: { type: "spring", damping: 25, stiffness: 200 },
    };
  };

  return (
    <motion.div
      {...getAnimation()}
      className={`${getBaseClass()} ${className}`}
      style={{ zIndex }}>
      {children}
    </motion.div>
  );
}

type PanelHeaderProps = {
  onClose: () => void;
  children: React.ReactNode;
  className?: string;
};

export function PanelHeader({
  onClose,
  children,
  className = "p-4 md:p-6 bg-white border-b border-stone-200 items-start",
}: PanelHeaderProps) {
  return (
    <div className={`flex justify-between shrink-0 ${className}`}>
      {children}
      <button
        onClick={onClose}
        className="p-2 hover:bg-stone-100 rounded-full transition-colors shrink-0">
        <X className="w-5 h-5 md:w-6 md:h-6 text-stone-500" />
      </button>
    </div>
  );
}
