/**
 * AccessibleDropdown - A fully accessible, theme-aware, reusable dropdown component
 * 
 * Features:
 * - Click to open/close (best for accessibility, also works with touch)
 * - Closes when clicking outside
 * - Keyboard navigation: Arrow keys, Escape to close, Tab navigation
 * - Theme-aware: Uses platform's primary/secondary colors via CSS variables
 * - Partner branding support: Automatically inherits tenant theme tokens
 * - Portal-based rendering: Prevents z-index and overflow issues
 * 
 * Built on Radix UI primitives for robust accessibility
 */

import * as React from "react";
import * as DropdownMenuPrimitive from "@radix-ui/react-dropdown-menu";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

// ============================================================================
// TYPE DEFINITIONS
// ============================================================================

export interface DropdownItem {
  /** Unique identifier for the item */
  id: string;
  /** Display label */
  label: string;
  /** Optional icon component */
  icon?: React.ReactNode;
  /** Click handler */
  onClick?: () => void;
  /** Disabled state */
  disabled?: boolean;
  /** Keyboard shortcut hint */
  shortcut?: string;
  /** Destructive action styling (red) */
  destructive?: boolean;
}

export interface DropdownSection {
  /** Optional section label */
  label?: string;
  /** Items in this section */
  items: DropdownItem[];
}

export interface AccessibleDropdownProps {
  /** The trigger element or text */
  trigger: React.ReactNode;
  /** Dropdown items - can be flat array or grouped sections */
  items?: DropdownItem[];
  /** Grouped sections with optional labels */
  sections?: DropdownSection[];
  /** Controlled open state */
  open?: boolean;
  /** Callback when open state changes */
  onOpenChange?: (open: boolean) => void;
  /** Alignment relative to trigger */
  align?: "start" | "center" | "end";
  /** Side relative to trigger */
  side?: "top" | "right" | "bottom" | "left";
  /** Additional trigger button classes */
  triggerClassName?: string;
  /** Additional content container classes */
  contentClassName?: string;
  /** Use primary color scheme for selected/active states */
  usePrimaryColors?: boolean;
  /** Minimum width of dropdown */
  minWidth?: number;
  /** Test ID for automation */
  "data-testid"?: string;
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export function AccessibleDropdown({
  trigger,
  items = [],
  sections = [],
  open,
  onOpenChange,
  align = "start",
  side = "bottom",
  triggerClassName,
  contentClassName,
  usePrimaryColors = false,
  minWidth = 180,
  "data-testid": testId,
}: AccessibleDropdownProps) {
  // Combine flat items into a single section if sections not provided
  const allSections: DropdownSection[] = sections.length > 0 
    ? sections 
    : items.length > 0 
      ? [{ items }] 
      : [];

  return (
    <DropdownMenuPrimitive.Root open={open} onOpenChange={onOpenChange}>
      {/* 
        TRIGGER BUTTON
        - Uses a dedicated button element (not asChild) to prevent parent event interference
        - Stops propagation to prevent Replit's tab rename behavior
        - Includes chevron indicator for dropdown affordance
        - Focus ring for keyboard navigation visibility
      */}
      <DropdownMenuPrimitive.Trigger
        type="button"
        className={cn(
          // Base styles
          "inline-flex items-center justify-center gap-2",
          "rounded-md px-3 py-2 text-sm font-medium",
          // Theme-aware colors (inherits from CSS variables)
          "bg-background text-foreground",
          "border border-input",
          // Hover state using elevation system
          "hover-elevate active-elevate-2",
          // Focus ring for keyboard navigation
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
          // Disabled state
          "disabled:pointer-events-none disabled:opacity-50",
          // Transition
          "transition-colors duration-150",
          triggerClassName
        )}
        data-testid={testId ? `${testId}-trigger` : "dropdown-trigger"}
        onPointerDown={(e) => {
          e.stopPropagation();
        }}
        onMouseDown={(e) => {
          e.stopPropagation();
        }}
        onClick={(e) => {
          e.stopPropagation();
        }}
        onKeyDown={(e) => {
          e.stopPropagation();
        }}
      >
        {trigger}
        <ChevronDown 
          className="h-4 w-4 opacity-50 transition-transform duration-200 data-[state=open]:rotate-180" 
          aria-hidden="true"
        />
      </DropdownMenuPrimitive.Trigger>

      {/* 
        DROPDOWN CONTENT
        - Rendered in a portal to avoid z-index/overflow issues
        - Constrained height with scroll for long lists
        - Smooth animations for open/close
      */}
      <DropdownMenuPrimitive.Portal>
        <DropdownMenuPrimitive.Content
          align={align}
          side={side}
          sideOffset={4}
          collisionPadding={8}
          className={cn(
            // Positioning & sizing - z-[9999] ensures it's above sticky headers, modals, etc.
            "z-[9999] overflow-hidden rounded-md",
            // Theme-aware background and border
            "bg-popover text-popover-foreground",
            "border border-border shadow-lg",
            // Max height with scroll - uses available height to prevent overflow
            "max-h-[var(--radix-dropdown-menu-content-available-height)]",
            "overflow-y-auto",
            // Padding
            "p-1",
            // Mobile-friendly: ensure minimum touch-friendly width
            "min-w-[160px] sm:min-w-[180px]",
            // Prevent content from going off-screen on mobile
            "max-w-[calc(100vw-16px)]",
            // Animations
            "data-[state=open]:animate-in data-[state=closed]:animate-out",
            "data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
            "data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95",
            "data-[side=bottom]:slide-in-from-top-2",
            "data-[side=left]:slide-in-from-right-2",
            "data-[side=right]:slide-in-from-left-2",
            "data-[side=top]:slide-in-from-bottom-2",
            contentClassName
          )}
          style={{ minWidth: `${minWidth}px` }}
          data-testid={testId ? `${testId}-content` : "dropdown-content"}
        >
          {allSections.map((section, sectionIndex) => (
            <React.Fragment key={sectionIndex}>
              {/* Section separator (except for first section) */}
              {sectionIndex > 0 && (
                <DropdownMenuPrimitive.Separator 
                  className="-mx-1 my-1 h-px bg-border" 
                />
              )}
              
              {/* Optional section label */}
              {section.label && (
                <DropdownMenuPrimitive.Label 
                  className="px-2 py-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider"
                >
                  {section.label}
                </DropdownMenuPrimitive.Label>
              )}
              
              {/* Section items */}
              {section.items.map((item) => (
                <DropdownMenuPrimitive.Item
                  key={item.id}
                  disabled={item.disabled}
                  onSelect={item.onClick}
                  className={cn(
                    // Base layout - min-h-[44px] for touch-friendly tap targets on mobile
                    "relative flex cursor-pointer select-none items-center gap-2",
                    "rounded-sm px-3 py-2.5 sm:px-2 sm:py-1.5 text-sm",
                    "min-h-[44px] sm:min-h-0",
                    // Focus/hover states (keyboard and mouse)
                    "outline-none transition-colors",
                    usePrimaryColors
                      ? "focus:bg-primary/10 focus:text-primary"
                      : "focus:bg-accent focus:text-accent-foreground",
                    // Destructive variant
                    item.destructive && "text-destructive focus:bg-destructive/10 focus:text-destructive",
                    // Disabled state
                    "data-[disabled]:pointer-events-none data-[disabled]:opacity-50"
                  )}
                  data-testid={testId ? `${testId}-item-${item.id}` : `dropdown-item-${item.id}`}
                >
                  {/* Optional icon */}
                  {item.icon && (
                    <span className="flex h-4 w-4 items-center justify-center shrink-0">
                      {item.icon}
                    </span>
                  )}
                  
                  {/* Label */}
                  <span className="flex-1">{item.label}</span>
                  
                  {/* Optional keyboard shortcut hint */}
                  {item.shortcut && (
                    <span className="ml-auto text-xs tracking-widest text-muted-foreground">
                      {item.shortcut}
                    </span>
                  )}
                </DropdownMenuPrimitive.Item>
              ))}
            </React.Fragment>
          ))}
        </DropdownMenuPrimitive.Content>
      </DropdownMenuPrimitive.Portal>
    </DropdownMenuPrimitive.Root>
  );
}

// ============================================================================
// USAGE EXAMPLES (in comments for reference)
// ============================================================================

/**
 * Basic usage with flat items:
 * 
 * ```tsx
 * <AccessibleDropdown
 *   trigger="Options"
 *   items={[
 *     { id: "edit", label: "Edit", icon: <Edit className="h-4 w-4" />, onClick: () => {} },
 *     { id: "delete", label: "Delete", destructive: true, onClick: () => {} },
 *   ]}
 * />
 * ```
 * 
 * With grouped sections:
 * 
 * ```tsx
 * <AccessibleDropdown
 *   trigger="Account"
 *   sections={[
 *     {
 *       label: "Profile",
 *       items: [
 *         { id: "settings", label: "Settings", onClick: () => {} },
 *         { id: "billing", label: "Billing", onClick: () => {} },
 *       ]
 *     },
 *     {
 *       label: "Actions",
 *       items: [
 *         { id: "logout", label: "Log out", destructive: true, onClick: () => {} },
 *       ]
 *     }
 *   ]}
 * />
 * ```
 * 
 * Controlled state:
 * 
 * ```tsx
 * const [open, setOpen] = useState(false);
 * <AccessibleDropdown
 *   trigger="Menu"
 *   open={open}
 *   onOpenChange={setOpen}
 *   items={[...]}
 * />
 * ```
 * 
 * Partner branding:
 * The component automatically inherits theme tokens from CSS variables:
 * - --primary, --primary-foreground for primary color scheme
 * - --accent, --accent-foreground for default hover states
 * - --popover, --popover-foreground for background
 * - --border for border color
 * 
 * Partners can override these in their theme configuration to customize the dropdown appearance.
 */

export default AccessibleDropdown;
