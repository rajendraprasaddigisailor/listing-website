import React, { createContext, useContext, useRef, useState, useEffect } from 'react';
import { motion, useMotionValue, useSpring, useTransform, type MotionValue } from 'framer-motion';

export interface DockContextType {
  mouseX: MotionValue<number>;
  magnification: number;
  distance: number;
  isHovered: boolean;
}

const DockContext = createContext<DockContextType>({
  mouseX: { get: () => Infinity, set: () => {} } as unknown as MotionValue<number>,
  magnification: 58,
  distance: 130,
  isHovered: false,
});

export interface DockProps {
  className?: string;
  magnification?: number;
  distance?: number;
  children: React.ReactNode;
  ariaLabel?: string;
}

/**
 * Magic UI Dock Container
 * Tracks cursor position across all dock icons and manages magnification physics.
 */
export const Dock: React.FC<DockProps> = ({
  className = '',
  magnification = 58,
  distance = 130,
  children,
  ariaLabel = 'Quick Navigation Dock',
}) => {
  const mouseX = useMotionValue(Infinity);
  const [isHovered, setIsHovered] = useState(false);
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setIsTouchDevice(window.matchMedia('(pointer: coarse)').matches);
    }
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (!isTouchDevice) {
      mouseX.set(e.clientX);
    }
  };

  const handleMouseEnter = () => {
    if (!isTouchDevice) {
      setIsHovered(true);
    }
  };

  const handleMouseLeave = () => {
    mouseX.set(Infinity);
    setIsHovered(false);
  };

  return (
    <DockContext.Provider value={{ mouseX, magnification, distance, isHovered }}>
      <nav
        className={`magic-dock-nav ${className}`}
        aria-label={ariaLabel}
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        <div className="magic-dock-panel" role="toolbar" aria-orientation="horizontal">
          {children}
        </div>
      </nav>
    </DockContext.Provider>
  );
};

export interface DockIconProps {
  size?: number;
  magnification?: number;
  distance?: number;
  className?: string;
  children: React.ReactNode;
}

/**
 * Magic UI DockIcon
 * Magnifies smoothly based on cursor proximity using spring physics.
 */
export const DockIcon: React.FC<DockIconProps> = ({
  size = 42,
  magnification: customMagnification,
  distance: customDistance,
  className = '',
  children,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const context = useContext(DockContext);
  const targetMagnification = customMagnification ?? context.magnification;
  const targetDistance = customDistance ?? context.distance;

  // Calculate distance from cursor clientX to the icon's center in viewport coordinates
  const distanceCalc = useTransform(context.mouseX, (val: number) => {
    const bounds = ref.current?.getBoundingClientRect() ?? { x: 0, width: 0 };
    return val - (bounds.x + bounds.width / 2);
  });

  // Map distance [-distance, 0, distance] to [size, magnification, size]
  const widthSync = useTransform(
    distanceCalc,
    [-targetDistance, 0, targetDistance],
    [size, targetMagnification, size],
    { clamp: true }
  );

  // Smooth out changes with snappy, natural spring physics
  const width = useSpring(widthSync, {
    mass: 0.1,
    stiffness: 160,
    damping: 12,
  });

  return (
    <motion.div
      ref={ref}
      style={{ width, height: width }}
      className={`magic-dock-icon ${className}`}
    >
      {children}
    </motion.div>
  );
};

export interface DockSeparatorProps {
  className?: string;
}

/**
 * DockSeparator
 * Sleek vertical divider separating navigation groups or actions.
 */
export const DockSeparator: React.FC<DockSeparatorProps> = ({ className = '' }) => (
  <div
    className={`magic-dock-separator ${className}`}
    role="separator"
    aria-orientation="vertical"
  />
);

export interface DockTooltipProps {
  label: string;
  id?: string;
  children: React.ReactNode;
}

/**
 * DockTooltip
 * Animated floating tooltip indicating the destination/action on hover or focus.
 */
export const DockTooltip: React.FC<DockTooltipProps> = ({ label, id, children }) => {
  const tooltipId = id || `tooltip-${label.toLowerCase().replace(/\s+/g, '-')}`;

  return (
    <div className="magic-dock-item-wrapper">
      {children}
      <span
        id={tooltipId}
        role="tooltip"
        className="magic-dock-tooltip"
      >
        {label}
      </span>
    </div>
  );
};
