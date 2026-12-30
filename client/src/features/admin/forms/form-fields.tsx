"use client";

import * as React from "react";
import { ImagePlus, Trash2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useController, type Control, type FieldPath, type FieldValues } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

export interface FieldOption {
  value: string;
  label: React.ReactNode;
  description?: React.ReactNode;
  badge?: React.ReactNode;
  disabled?: boolean;
}

interface BaseProps<T extends FieldValues> {
  control: Control<T>;
  name: FieldPath<T>;
  label: React.ReactNode;
  required?: boolean;
  description?: React.ReactNode;
  className?: string;
  disabled?: boolean;
}

/** Schemas report `validation.*` keys; anything else is shown as written. */
function useErrorText() {
  const t = useTranslations("validation");
  return (message: string | undefined) =>
    message ? (t.has(message) ? t(message) : message) : undefined;
}

function useFormField<T extends FieldValues>(control: Control<T>, name: FieldPath<T>) {
  const id = React.useId();
  const errorText = useErrorText();
  const {
    field: { ref: inputRef, value, onChange, onBlur },
    fieldState,
  } = useController({ control, name });
  const error = errorText(fieldState.error?.message);
  return {
    inputRef,
    value,
    onChange,
    onBlur,
    error,
    id,
    aria: {
      "aria-invalid": error ? true : undefined,
      "aria-describedby": error ? `${id}-error` : undefined,
    },
  };
}

function FieldShell({
  id,
  label,
  required,
  description,
  error,
  className,
  children,
}: {
  id: string;
  label: React.ReactNode;
  required?: boolean;
  description?: React.ReactNode;
  error?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Field data-invalid={error ? true : undefined} className={cn("gap-1.5", className)}>
      <FieldLabel htmlFor={id}>
        {label}
        {required ? <span className="text-destructive">*</span> : null}
      </FieldLabel>
      {children}
      {description ? <FieldDescription>{description}</FieldDescription> : null}
      <FieldError id={`${id}-error`}>{error}</FieldError>
    </Field>
  );
}

export function TextField<T extends FieldValues>({
  control,
  name,
  type = "text",
  placeholder,
  dir,
  inputMode,
  ...shell
}: BaseProps<T> &
  Pick<React.ComponentProps<typeof Input>, "type" | "placeholder" | "dir" | "inputMode">) {
  const { inputRef, value, onChange, onBlur, error, id, aria } = useFormField(control, name);
  return (
    <FieldShell id={id} error={error} {...shell}>
      <Input
        ref={inputRef}
        name={name}
        onChange={onChange}
        onBlur={onBlur}
        {...aria}
        id={id}
        type={type}
        dir={dir}
        inputMode={inputMode}
        placeholder={placeholder}
        disabled={shell.disabled}
        value={(value ?? "") as string}
      />
    </FieldShell>
  );
}

export function TextareaField<T extends FieldValues>({
  control,
  name,
  placeholder,
  rows = 3,
  ...shell
}: BaseProps<T> & { placeholder?: string; rows?: number }) {
  const { inputRef, value, onChange, onBlur, error, id, aria } = useFormField(control, name);
  return (
    <FieldShell id={id} error={error} {...shell}>
      <Textarea
        ref={inputRef}
        name={name}
        onChange={onChange}
        onBlur={onBlur}
        {...aria}
        id={id}
        rows={rows}
        placeholder={placeholder}
        disabled={shell.disabled}
        value={(value ?? "") as string}
      />
    </FieldShell>
  );
}

export function SelectField<T extends FieldValues>({
  control,
  name,
  options,
  placeholder,
  onValueChange,
  ...shell
}: BaseProps<T> & {
  options: FieldOption[];
  placeholder?: string;
  /** Runs after the form value changes, for fields that depend on this one. */
  onValueChange?: (value: string) => void;
}) {
  const { inputRef, value, onChange, error, id, aria } = useFormField(control, name);
  return (
    <FieldShell id={id} error={error} {...shell}>
      <Select value={(value ?? "") as string} disabled={shell.disabled}
        onValueChange={(next) => {
          onChange(next);
          onValueChange?.(next);
        }}
      >
        <SelectTrigger {...aria} id={id} ref={inputRef} className="w-full">
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value} disabled={option.disabled}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </FieldShell>
  );
}

const CHOICE_CARD =
  "flex cursor-pointer items-start gap-3 rounded-lg border border-border p-3 has-data-[state=checked]:border-primary has-data-[state=checked]:bg-primary/5";

function ChoiceText({ option }: { option: Omit<FieldOption, "value"> }) {
  return (
    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
      <span className="text-sm font-medium">{option.label}</span>
      {option.description ? (
        <span className="text-xs font-normal text-muted-foreground">{option.description}</span>
      ) : null}
    </span>
  );
}

export function CheckboxField<T extends FieldValues>({
  control,
  name,
  label,
  description,
  className,
  disabled,
}: Omit<BaseProps<T>, "required">) {
  const { inputRef, value, onChange, onBlur, id } = useFormField(control, name);
  return (
    <FieldLabel htmlFor={id} className={cn(CHOICE_CARD, "w-full", className)}>
      <Checkbox
        id={id}
        ref={inputRef}
        checked={Boolean(value)}
        onCheckedChange={(checked) => onChange(checked === true)}
        onBlur={onBlur}
        disabled={disabled}
      />
      <ChoiceText option={{ label, description }} />
    </FieldLabel>
  );
}

export function CheckboxGroupField<T extends FieldValues>({
  control,
  name,
  options,
  optionsClassName,
  ...shell
}: BaseProps<T> & { options: FieldOption[]; optionsClassName?: string }) {
  const { value, onChange, error, id } = useFormField(control, name);
  const selected = (value ?? []) as string[];
  return (
    <FieldShell id={id} error={error} {...shell}>
      <div id={id} role="group" className={cn("grid gap-2 sm:grid-cols-2", optionsClassName)}>
        {options.map((option) => (
          <FieldLabel
            key={option.value}
            htmlFor={`${id}-${option.value}`}
            className={cn(CHOICE_CARD, "w-full")}
          >
            <Checkbox
              id={`${id}-${option.value}`}
              checked={selected.includes(option.value)}
              disabled={option.disabled || shell.disabled}
              onCheckedChange={(checked) =>
                onChange(
                  checked === true
                    ? [...selected, option.value]
                    : selected.filter((item) => item !== option.value),
                )
              }
            />
            <ChoiceText option={option} />
            {option.badge}
          </FieldLabel>
        ))}
      </div>
    </FieldShell>
  );
}

export function RadioCardsField<T extends FieldValues>({
  control,
  name,
  options,
  optionsClassName,
  ...shell
}: BaseProps<T> & { options: FieldOption[]; optionsClassName?: string }) {
  const { value, onChange, error, id } = useFormField(control, name);
  return (
    <FieldShell id={id} error={error} {...shell}>
      <RadioGroup
        id={id}
        value={(value ?? "") as string}
        onValueChange={onChange}
        disabled={shell.disabled}
        className={cn("grid gap-2", optionsClassName)}
      >
        {options.map((option) => (
          <FieldLabel
            key={option.value}
            htmlFor={`${id}-${option.value}`}
            className={cn(CHOICE_CARD, "w-full")}
          >
            <RadioGroupItem
              id={`${id}-${option.value}`}
              value={option.value}
              disabled={option.disabled}
            />
            <ChoiceText option={option} />
            {option.badge}
          </FieldLabel>
        ))}
      </RadioGroup>
    </FieldShell>
  );
}

/** Image picker with drag and drop. The mock keeps an object URL as the value. */
export function ImageField<T extends FieldValues>({
  control,
  name,
  hint,
  maxMb = 2,
  ...shell
}: BaseProps<T> & { hint?: string; maxMb?: number }) {
  const isAr = useLocale() === "ar";
  const fileRef = React.useRef<HTMLInputElement>(null);
  const { value, onChange, error, id } = useFormField(control, name);
  const url = (value ?? "") as string;

  const accept = (file: File | undefined) => {
    if (!file) return;
    if (!/^image\/(png|jpe?g|webp)$/.test(file.type) || file.size > maxMb * 1024 * 1024) {
      toast.error(
        isAr
          ? `اختر صورة PNG أو JPG أو WebP حتى ${maxMb} ميجابايت`
          : `Choose a PNG, JPG or WebP image up to ${maxMb} MB`,
      );
      return;
    }
    onChange(URL.createObjectURL(file));
  };

  return (
    <FieldShell id={id} error={error} {...shell}>
      <div
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault();
          accept(event.dataTransfer.files[0]);
        }}
        className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-border bg-muted/40 p-4 text-center"
      >
        {url ? (
          // eslint-disable-next-line @next/next/no-img-element -- object URL preview
          <img src={url} alt="" className="max-h-40 rounded-md object-contain" />
        ) : (
          <ImagePlus className="size-8 text-muted-foreground" />
        )}
        {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
        <div className="flex gap-2">
          <Button
            id={id}
            type="button"
            variant="outline"
            size="sm"
            onClick={() => fileRef.current?.click()}
          >
            {isAr ? "اختيار صورة" : "Choose image"}
          </Button>
          {url ? (
            <Button type="button" variant="ghost" size="sm" onClick={() => onChange("")}>
              <Trash2 />
              {isAr ? "إزالة" : "Remove"}
            </Button>
          ) : null}
        </div>
        <Input
          ref={fileRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="hidden"
          onChange={(event) => {
            accept(event.target.files?.[0]);
            event.target.value = "";
          }}
        />
      </div>
    </FieldShell>
  );
}
