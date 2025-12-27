/**
 * AccessibleDropdown - A fully accessible, theme-aware, reusable dropdown component
 * 
 * IMPORTANT: Does NOT use portal to document.body to avoid Replit IDE conflicts.
 * Uses relative/absolute positioning within the component's container.
 * 
 * Features:
 * - Click to open/close
 * - Click outside to close
 * - Escape key to close
 * - Arrow key navigation
 * - Full mobile support with 44px touch targets
 * - Theme-aware via CSS variables
 * - Partner branding support
 */

import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface DropdownItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  shortcut?: string;
  destructive?: boolean;
}

export interface DropdownSection {
  label?: string;
  items: DropdownItem[];
}

export interface AccessibleDropdownProps {
  trigger: React.ReactNode;
  items?: DropdownItem[];
  sections?: DropdownSection[];
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  align?: "start" | "center" | "end";
  side?: "top" | "right" | "bottom" | "left";
  triggerClassName?: string;
  contentClassName?: string;
  usePrimaryColors?: boolean;
  minWidth?: number;
  "data-testid"?: string;
}

export function AccessibleDropdown({
  trigger,
  items = [],
  sections = [],
  open: controlledOpen,
  onOpenChange,
  align = "start",
  side = "bottom",
  triggerClassName,
  contentClassName,
  usePrimaryColors = false,
  minWidth = 180,
  "data-testid": testId,
}: AccessibleDropdownProps) {
  const [internalOpen, setInternalOpen] = React.useState(false);
  const [focusedIndex, setFocusedIndex] = React.useState(-1);
  
  const containerRef = React.useRef<HTMLDivElement>(null);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const menuRef = React.useRef<HTMLDivElement>(null);
  const itemRefs = React.useRef<(HTMLButtonElement | null)[]>([]);

  const isControlled = controlledOpen !== undefined;
  const isOpen = isControlled ? controlledOpen : internalOpen;

  const setIsOpen = React.useCallback((value: boolean) => {
    if (!isControlled) {
      setInternalOpen(value);
    }
    onOpenChange?.(value);
  }, [isControlled, onOpenChange]);

  const allSections: DropdownSection[] = sections.length > 0 
    ? sections 
    : items.length > 0 
      ? [{ items }] 
      : [];

  const allItems = allSections.flatMap(s => s.items);

  React.useEffect(() => {
    if (isOpen) {
      setFocusedIndex(-1);
    }
  }, [isOpen]);

  React.useEffect(() => {
    if (!isOpen) return;
    
    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node;
      
      if (containerRef.current?.contains(target)) {
        return;
      }
      
      setIsOpen(false);
    };
    
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };
    
    document.addEventListener("mousedown", handleClickOutside, true);
    document.addEventListener("touchstart", handleClickOutside, true);
    document.addEventListener("keydown", handleEscape, true);
    
    return () => {
      document.removeEventListener("mousedown", handleClickOutside, true);
      document.removeEventListener("touchstart", handleClickOutside, true);
      document.removeEventListener("keydown", handleEscape, true);
    };
  }, [isOpen, setIsOpen]);

  const handleTriggerClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsOpen(!isOpen);
  };

  const handleTriggerPointerDown = (event: React.PointerEvent<HTMLButtonElement>) => {
    event.stopPropagation();
  };

  const handleTriggerMouseDown = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
  };

  const handleTriggerKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      setIsOpen(!isOpen);
    } else if (event.key === "ArrowDown" && !isOpen) {
      event.preventDefault();
      setIsOpen(true);
    } else if (event.key === "Escape" && isOpen) {
      event.preventDefault();
      setIsOpen(false);
    }
  };

  const handleMenuKeyDown = (event: React.KeyboardEvent) => {
    event.stopPropagation();
    
    const enabledIndices = allItems
      .map((item, idx) => ({ item, idx }))
      .filter(({ item }) => !item.disabled)
      .map(({ idx }) => idx);
    
    if (enabledIndices.length === 0) return;
    
    const currentEnabledPosition = enabledIndices.indexOf(focusedIndex);
    
    switch (event.key) {
      case "ArrowDown": {
        event.preventDefault();
        const nextPosition = currentEnabledPosition < enabledIndices.length - 1 
          ? currentEnabledPosition + 1 
          : 0;
        const nextIndex = enabledIndices[nextPosition];
        setFocusedIndex(nextIndex);
        itemRefs.current[nextIndex]?.focus();
        break;
      }
      case "ArrowUp": {
        event.preventDefault();
        const prevPosition = currentEnabledPosition > 0 
          ? currentEnabledPosition - 1 
          : enabledIndices.length - 1;
        const prevIndex = enabledIndices[prevPosition];
        setFocusedIndex(prevIndex);
        itemRefs.current[prevIndex]?.focus();
        break;
      }
      case "Home": {
        event.preventDefault();
        const firstIndex = enabledIndices[0];
        setFocusedIndex(firstIndex);
        itemRefs.current[firstIndex]?.focus();
        break;
      }
      case "End": {
        event.preventDefault();
        const lastIndex = enabledIndices[enabledIndices.length - 1];
        setFocusedIndex(lastIndex);
        itemRefs.current[lastIndex]?.focus();
        break;
      }
      case "Tab": {
        setIsOpen(false);
        break;
      }
    }
  };

  const handleItemClick = (item: DropdownItem, event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    
    if (item.disabled) return;
    
    item.onClick?.();
    setIsOpen(false);
    triggerRef.current?.focus();
  };

  const handleItemKeyDown = (item: DropdownItem, event: React.KeyboardEvent) => {
    event.stopPropagation();
    
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (!item.disabled) {
        item.onClick?.();
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    }
  };

  let itemIndex = 0;

  const alignmentClasses = {
    start: "left-0",
    center: "left-1/2 -translate-x-1/2",
    end: "right-0",
  };

  const sideClasses = {
    bottom: "top-full mt-1",
    top: "bottom-full mb-1",
    left: "right-full mr-1 top-0",
    right: "left-full ml-1 top-0",
  };

  return (
    <div 
      ref={containerRef}
      className="relative inline-block"
      data-dropdown-container="true"
    >
      <button
        ref={triggerRef}
        type="button"
        role="button"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={handleTriggerClick}
        onPointerDown={handleTriggerPointerDown}
        onMouseDown={handleTriggerMouseDown}
        onKeyDown={handleTriggerKeyDown}
        onTouchStart={(e) => e.stopPropagation()}
        onTouchEnd={(e) => e.stopPropagation()}
        className={cn(
          "inline-flex items-center justify-center gap-2",
          "rounded-md px-3 py-2 text-sm font-medium",
          "bg-background text-foreground",
          "border border-input",
          "hover-elevate active-elevate-2",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
          "disabled:pointer-events-none disabled:opacity-50",
          "transition-colors duration-150",
          "select-none",
          triggerClassName
        )}
        data-testid={testId ? `${testId}-trigger` : "dropdown-trigger"}
        data-dropdown-trigger="true"
        data-state={isOpen ? "open" : "closed"}
      >
        {trigger}
        <ChevronDown 
          className={cn(
            "h-4 w-4 opacity-50 transition-transform duration-200",
            isOpen && "rotate-180"
          )}
          aria-hidden="true"
        />
      </button>
      
      {isOpen && (
        <div
          ref={menuRef}
          role="menu"
          aria-orientation="vertical"
          tabIndex={-1}
          onKeyDown={handleMenuKeyDown}
          onPointerDown={(e) => e.stopPropagation()}
          onMouseDown={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
          className={cn(
            "absolute z-[9999] overflow-hidden rounded-md",
            "bg-popover text-popover-foreground",
            "border border-border shadow-lg",
            "max-h-[300px] overflow-y-auto",
            "p-1",
            "min-w-[160px] sm:min-w-[180px]",
            "animate-in fade-in-0 zoom-in-95 duration-150",
            alignmentClasses[align],
            sideClasses[side],
            contentClassName
          )}
          style={{ minWidth: `${minWidth}px` }}
          data-testid={testId ? `${testId}-content` : "dropdown-content"}
          data-dropdown-menu="true"
        >
          {allSections.map((section, sectionIndex) => (
            <div key={sectionIndex} role="group">
              {sectionIndex > 0 && (
                <div 
                  role="separator" 
                  className="-mx-1 my-1 h-px bg-border" 
                />
              )}
              
              {section.label && (
                <div 
                  className="px-2 py-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider"
                  role="presentation"
                >
                  {section.label}
                </div>
              )}
              
              {section.items.map((item) => {
                const currentIndex = itemIndex++;
                return (
                  <button
                    key={item.id}
                    ref={(el) => { itemRefs.current[currentIndex] = el; }}
                    type="button"
                    role="menuitem"
                    tabIndex={focusedIndex === currentIndex ? 0 : -1}
                    disabled={item.disabled}
                    onClick={(e) => handleItemClick(item, e)}
                    onKeyDown={(e) => handleItemKeyDown(item, e)}
                    onPointerDown={(e) => e.stopPropagation()}
                    onMouseDown={(e) => e.stopPropagation()}
                    className={cn(
                      "relative flex w-full cursor-pointer select-none items-center gap-2",
                      "rounded-sm px-3 py-2.5 sm:px-2 sm:py-1.5 text-sm text-left",
                      "min-h-[44px] sm:min-h-0",
                      "outline-none transition-colors",
                      usePrimaryColors
                        ? "hover:bg-primary/10 hover:text-primary focus:bg-primary/10 focus:text-primary"
                        : "hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground",
                      item.destructive && "text-destructive hover:bg-destructive/10 hover:text-destructive focus:bg-destructive/10 focus:text-destructive",
                      item.disabled && "pointer-events-none opacity-50"
                    )}
                    data-testid={testId ? `${testId}-item-${item.id}` : `dropdown-item-${item.id}`}
                  >
                    {item.icon && (
                      <span className="flex h-4 w-4 items-center justify-center shrink-0">
                        {item.icon}
                      </span>
                    )}
                    
                    <span className="flex-1">{item.label}</span>
                    
                    {item.shortcut && (
                      <span className="ml-auto text-xs tracking-widest text-muted-foreground">
                        {item.shortcut}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default AccessibleDropdown;
