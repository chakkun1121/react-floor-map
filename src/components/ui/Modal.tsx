import React, { useState } from "react";
import { motion } from "motion/react";
import { X } from "lucide-react";
import { getNextZIndex } from "../../utils/zIndex";

type ModalProps = {
  onClose: () => void;
  children: React.ReactNode;
  className?: string;
  backdropClassName?: string;
  animation?: "scale" | "slide-down";
};

export function Modal({
  onClose,
  children,
  className = "w-full max-w-2xl max-h-[85vh] rounded-2xl",
  backdropClassName = "items-center justify-center p-4 bg-stone-900/40 backdrop-blur-sm",
  animation = "scale",
}: ModalProps) {
  const [zIndex] = useState(() => getNextZIndex());

  const getAnimation = () => {
    if (animation === "slide-down") {
      return {
        initial: { opacity: 0, y: -20 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: -20 },
      };
    }
    return {
      initial: { scale: 0.95, opacity: 0 },
      animate: { scale: 1, opacity: 1 },
      exit: { scale: 0.95, opacity: 0 },
    };
  };

  return (
    <div
      className={`fixed inset-0 flex ${backdropClassName}`}
      style={{ zIndex }}
      onPointerDown={onClose}>
      <motion.div
        {...getAnimation()}
        className={`bg-white shadow-xl flex flex-col overflow-hidden ${className}`}
        onPointerDown={e => e.stopPropagation()}
        onClick={e => e.stopPropagation()}>
        {children}
      </motion.div>
    </div>
  );
}

type ModalHeaderProps = {
  onClose: () => void;
  children: React.ReactNode;
  className?: string;
};

export function ModalHeader({
  onClose,
  children,
  className = "p-4 border-b border-stone-200 bg-stone-50 items-center",
}: ModalHeaderProps) {
  return (
    <div className={`flex justify-between shrink-0 ${className}`}>
      {children}
      <button
        onClick={onClose}
        className="p-2 hover:bg-stone-200 rounded-full transition-colors shrink-0">
        <X className="w-5 h-5 text-stone-500" />
      </button>
    </div>
  );
}
