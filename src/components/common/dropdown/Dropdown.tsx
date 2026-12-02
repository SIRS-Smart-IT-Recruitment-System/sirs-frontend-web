import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown } from "lucide-react";
import "./Dropdown.css";

interface DropdownOption {
    label: string;
    value: string;
}

interface DropdownProps {
    "aria-label"?: string;
    label?: string;
    name?: string;
    options: readonly DropdownOption[];
    placeholder?: string;
    value?: string;
    defaultValue?: string;
    onValueChange?: (value: string) => void;
    disabled?: boolean;
    required?: boolean;
    error?: string;
    compact?: boolean;
    className?: string;
}

const edge = 10;
const gap = 6;

function getPanelPosition(trigger: HTMLElement): CSSProperties {
    const rect = trigger.getBoundingClientRect();
    const above = rect.top - gap - edge;
    const below = window.innerHeight - rect.bottom - gap - edge;
    const opensUp = below < 200 && above > below;
    const width = Math.min(Math.max(rect.width, 176), window.innerWidth - edge * 2);

    return {
        left: Math.max(edge, Math.min(rect.left, window.innerWidth - width - edge)),
        width,
        maxHeight: Math.max(40, Math.min(260, opensUp ? above : below)),
        ...(opensUp
            ? { bottom: window.innerHeight - rect.top + gap }
            : { top: rect.bottom + gap }),
    };
}

function Dropdown({
    "aria-label": ariaLabel,
    label,
    name,
    options,
    placeholder,
    value,
    defaultValue = "",
    onValueChange,
    disabled = false,
    required = false,
    error,
    compact,
    className = "",
}: DropdownProps) {
    const id = useId();
    const control = useRef<HTMLButtonElement>(null);
    const panel = useRef<HTMLUListElement>(null);
    const activeOption = useRef<HTMLLIElement>(null);
    const [internalValue, setInternalValue] = useState(defaultValue);
    const [position, setPosition] = useState<{ style: CSSProperties; host: HTMLElement } | null>(null);
    const [activeIndex, setActiveIndex] = useState(0);
    const isControlled = value !== undefined;
    const selected = value ?? internalValue;
    const choices = placeholder === undefined || required
        ? options
        : [{ label: placeholder, value: "" }, ...options];
    const selectedIndex = choices.findIndex((option) => option.value === selected);
    const open = position !== null && !disabled && choices.length > 0;
    const listId = id + "-options";
    const highlightedIndex = Math.min(activeIndex, choices.length - 1);

    useEffect(() => {
        const form = control.current?.form;
        if (!form || isControlled) return;

        const onReset = () => setInternalValue(defaultValue);
        form.addEventListener("reset", onReset);
        return () => form.removeEventListener("reset", onReset);
    }, [isControlled, defaultValue]);

    useEffect(() => {
        if (!open) return;

        function closeOutside(event: PointerEvent) {
            if (
                event.target instanceof Node &&
                !control.current?.contains(event.target) &&
                !panel.current?.contains(event.target)
            ) {
                setPosition(null);
            }
        }

        function reposition(event: Event) {
            const trigger = control.current;
            const target = event.target;
            if (!trigger || (target instanceof Node && panel.current?.contains(target))) return;

            const rect = trigger.getBoundingClientRect();
            const scrollArea = target instanceof HTMLElement && target.contains(trigger)
                ? target.getBoundingClientRect() : undefined;
            if (rect.bottom <= Math.max(0, scrollArea?.top ?? 0) ||
                rect.top >= Math.min(window.innerHeight, scrollArea?.bottom ?? window.innerHeight)) {
                setPosition(null);
                return;
            }
            const style = getPanelPosition(trigger);
            setPosition((current) => current && { ...current, style });
        }

        document.addEventListener("pointerdown", closeOutside);
        window.addEventListener("resize", reposition);
        window.addEventListener("scroll", reposition, true);
        return () => {
            document.removeEventListener("pointerdown", closeOutside);
            window.removeEventListener("resize", reposition);
            window.removeEventListener("scroll", reposition, true);
        };
    }, [open]);

    useLayoutEffect(() => {
        if (!open || !panel.current || !activeOption.current) return;
        const list = panel.current;
        const item = activeOption.current;
        const listRect = list.getBoundingClientRect();
        const itemRect = item.getBoundingClientRect();
        if (itemRect.top < listRect.top) list.scrollTop -= listRect.top - itemRect.top;
        if (itemRect.bottom > listRect.bottom) list.scrollTop += itemRect.bottom - listRect.bottom;
    }, [open, highlightedIndex]);

    function show(index = Math.max(0, selectedIndex)) {
        if (!control.current || !choices.length) return;
        setActiveIndex(index);
        setPosition({
            style: getPanelPosition(control.current),
            host: control.current.closest<HTMLElement>("[data-dropdown-layer], dialog") ?? document.body,
        });
    }

    function choose(index: number) {
        const option = choices[index];
        if (!option) return;
        if (!isControlled) setInternalValue(option.value);
        onValueChange?.(option.value);
        setPosition(null);
    }

    function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
        const { key } = event;
        if (key === "Escape" && open) {
            event.preventDefault();
            event.stopPropagation();
            setPosition(null);
            return;
        }
        if (key === "Tab") {
            setPosition(null);
            return;
        }
        if (key === "ArrowDown" || key === "ArrowUp" || key === "Home" || key === "End") {
            event.preventDefault();
            const last = choices.length - 1;
            const direction = key === "ArrowDown" ? 1 : -1;
            const next = key === "Home" ? 0 : key === "End" ? last
                : open ? Math.min(last, Math.max(0, highlightedIndex + direction))
                : selectedIndex >= 0 ? selectedIndex : direction === 1 ? 0 : last;
            if (open) setActiveIndex(next);
            else show(next);
            return;
        }
        if (open && (key === "Enter" || key === " ")) {
            event.preventDefault();
            choose(highlightedIndex);
            return;
        }
        if (key.length === 1 && key !== " " && !event.ctrlKey && !event.metaKey && !event.altKey) {
            const index = choices.findIndex(({ label: optionLabel }) =>
                optionLabel.toLocaleLowerCase("vi").startsWith(key.toLocaleLowerCase("vi"))
            );
            if (index < 0) return;
            event.preventDefault();
            if (open) setActiveIndex(index);
            else show(index);
        }
    }

    return (
        <div className={`dropdown-group ${className}`} data-compact={compact || undefined}>
            {label && (
                <label
                    id={id + "-label"}
                    htmlFor={id}
                    className="dropdown-label"
                >
                    {label}
                </label>
            )}
            {name && <input type="hidden" name={name} value={selected} disabled={disabled} />}
            <button
                ref={control}
                id={id}
                type="button"
                className="dropdown-field"
                role="combobox"
                aria-label={ariaLabel}
                aria-labelledby={label && !ariaLabel ? id + "-label" : undefined}
                aria-controls={open ? listId : undefined}
                aria-expanded={open}
                aria-activedescendant={open ? listId + "-" + highlightedIndex : undefined}
                aria-required={required || undefined}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? id + "-error" : undefined}
                disabled={disabled || choices.length === 0}
                onClick={() => {
                    control.current?.focus({ preventScroll: true });
                    if (open) setPosition(null);
                    else show();
                }}
                onBlur={() => setPosition(null)}
                onKeyDown={handleKeyDown}
            >
                <span data-placeholder={selectedIndex < 0 || !selected || undefined}>
                    {choices[selectedIndex]?.label ?? placeholder ?? "Vui lòng chọn"}
                </span>
                <ChevronDown size={16} aria-hidden="true" />
            </button>
            {error && <span className="dropdown-error" id={id + "-error"}>{error}</span>}
            {open && createPortal(
                <ul
                    id={listId}
                    role="listbox"
                    aria-label={ariaLabel ?? label ?? "Các lựa chọn"}
                    ref={panel}
                    className="dropdown-panel dropdown-options"
                    style={position.style}
                >
                    {choices.map((option, index) => (
                        <li
                            key={option.value}
                            id={listId + "-" + index}
                            role="option"
                            aria-selected={option.value === selected}
                            data-active={index === highlightedIndex || undefined}
                            ref={index === highlightedIndex ? activeOption : undefined}
                            onPointerDown={(event) => event.preventDefault()}
                            onPointerMove={(event) => {
                                if (event.pointerType === "mouse") setActiveIndex(index);
                            }}
                            onClick={() => choose(index)}
                        >
                            <span>{option.label}</span>
                            {option.value === selected && <Check size={16} aria-hidden="true" />}
                        </li>
                    ))}
                </ul>,
                position.host
            )}
        </div>
    );
}

export default Dropdown;
