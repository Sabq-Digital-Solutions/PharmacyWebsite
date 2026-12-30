"use client";

import * as React from "react";
import Image from "next/image";
import { ImagePlus } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useController, type Control, type FieldPath, type FieldValues } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FieldError } from "@/components/ui/field";
import { useAdminState } from "@/features/admin/admin-context";
import { INITIAL_MEDIA, type MediaAssetItem } from "@/features/admin/content/content-shared";

/** Picks an image that is already in the media library. */
export function MediaPickerField<T extends FieldValues>({
  control,
  name,
  label,
}: {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
}) {
  const isAr = useLocale() === "ar";
  const t = useTranslations("validation");
  const [open, setOpen] = React.useState(false);
  const [media] = useAdminState<MediaAssetItem[]>("content.media", INITIAL_MEDIA);
  const {
    field: { ref: buttonRef, value, onChange },
    fieldState,
  } = useController({ control, name });
  const url = (value ?? "") as string;
  const message = fieldState.error?.message;

  return (
    <div
      data-invalid={message ? true : undefined}
      className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-border bg-muted/40 p-4 text-center data-invalid:border-destructive"
    >
      {url ? (
        <div className="relative h-28 w-full">
          <Image src={url} alt="" fill sizes="24rem" className="rounded-md object-contain" />
        </div>
      ) : (
        <ImagePlus className="size-7 text-muted-foreground" />
      )}
      <p className="text-sm font-medium">{label}</p>
      <Button ref={buttonRef} type="button" variant="link" size="sm" onClick={() => setOpen(true)}>
        {isAr ? "اختيار من مكتبة الوسائط" : "Choose from the media library"}
      </Button>
      <FieldError>{message ? (t.has(message) ? t(message) : message) : undefined}</FieldError>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{isAr ? "مكتبة الوسائط" : "Media library"}</DialogTitle>
          </DialogHeader>
          <div className="grid max-h-96 grid-cols-2 gap-3 overflow-y-auto sm:grid-cols-3">
            {media.map((item) => (
              <Button
                key={item.id}
                type="button"
                variant={item.url === url ? "default" : "outline"}
                className="h-auto flex-col gap-1 p-2"
                onClick={() => {
                  onChange(item.url);
                  setOpen(false);
                }}
              >
                <span className="relative block h-24 w-full">
                  <Image src={item.url} alt={item.alt} fill sizes="12rem" className="rounded object-contain" />
                </span>
                <span className="w-full truncate text-xs">{item.filename}</span>
              </Button>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
