"use client";

import * as React from "react";
import Image from "next/image";
import {
  FileText,
  MapPin,
  MessageCircle,
  Minus,
  Search,
  Send,
  ShieldCheck,
  Truck,
  X,
} from "lucide-react";
import { useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { Locale } from "@/types/domain";

interface ChatMessage {
  id: string;
  sender: "bot" | "user";
  text: string;
  time: string;
  actionHref?: string;
  actionLabel?: string;
}

/** The mobile bottom bar opens the assistant through this window event. */
export const OPEN_ASSISTANT_EVENT = "open-assistant";

export function PharmacyChatbot() {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";
  const idRef = React.useRef(1);
  const [open, setOpen] = React.useState(false);
  const [draft, setDraft] = React.useState("");

  React.useEffect(() => {
    const openChat = () => setOpen(true);
    window.addEventListener(OPEN_ASSISTANT_EVENT, openChat);
    return () => window.removeEventListener(OPEN_ASSISTANT_EVENT, openChat);
  }, []);
  const [messages, setMessages] = React.useState<ChatMessage[]>([
    {
      id: "welcome",
      sender: "bot",
      text: isAr
        ? "أهلاً بيك في صيدليات آل عمران، أنا مساعدك. أقدر أساعدك في البحث عن المنتجات، متابعة طلبك، أو معرفة خدمات الصيدلية."
        : "Welcome to Al-Omran Pharmacies! I can help you search for products, track your order, or explore pharmacy services.",
      time: isAr ? "الآن" : "Now",
    },
  ]);

  const replyFor = (topic: string, msgId: string): ChatMessage => {
    const t = topic.toLowerCase();
    if (t.includes("روشت") || t.includes("prescription")) {
      return {
        id: msgId,
        sender: "bot",
        text: isAr
          ? "يمكنك رفع صورة واضحة للروشتة الطبية وسيقوم الصيدلي بمراجعتها يدويًا."
          : "Upload a clear photo of your prescription for manual pharmacist review.",
        time: isAr ? "الآن" : "Now",
        actionHref: "/services/prescription",
        actionLabel: isAr ? "اطلب بالروشتة" : "Order by Prescription",
      };
    }
    if (t.includes("تأمين") || t.includes("insurance")) {
      return {
        id: msgId,
        sender: "bot",
        text: isAr
          ? "نقبل بطاقات التأمين المعتمدة (أكسا، نيكست كير، صحة وان، ميتلايف، وغيرها) داخل السويس."
          : "We accept approved insurance providers (AXA, NextCare, SehaOne, MetLife, and more) in Suez.",
        time: isAr ? "الآن" : "Now",
        actionHref: "/services/insurance",
        actionLabel: isAr ? "خدمات التأمين" : "Insurance Services",
      };
    }
    if (t.includes("طلب") || t.includes("متابعة") || t.includes("track") || t.includes("order")) {
      return {
        id: msgId,
        sender: "bot",
        text: isAr
          ? "يمكنك متابعة حالة طلبك لحظيًا برقم المرجع ورقم الموبايل."
          : "Track your order live with your reference number and mobile number.",
        time: isAr ? "الآن" : "Now",
        actionHref: "/track-order",
        actionLabel: isAr ? "متابعة الطلب" : "Track Order",
      };
    }
    if (t.includes("فرع") || t.includes("فروع") || t.includes("مواعيد") || t.includes("branch")) {
      return {
        id: msgId,
        sender: "bot",
        text: isAr
          ? "فروعنا تغطي حي السويس، حي فيصل، وحي الأربعين داخل محافظة السويس."
          : "Our branches serve Suez District, Faisal District, and El-Arbaeen in Suez.",
        time: isAr ? "الآن" : "Now",
        actionHref: "/branches",
        actionLabel: isAr ? "فروعنا في السويس" : "View Branches",
      };
    }
    return {
      id: msgId,
      sender: "bot",
      text: isAr
        ? "تقدر تبحث عن أي دواء أو منتج عناية يومية بالاسم أو المادة الفعالة من صفحة البحث."
        : "You can search for any medicine or care product by name or active ingredient.",
      time: isAr ? "الآن" : "Now",
      actionHref: "/search",
      actionLabel: isAr ? "البحث عن دواء أو منتج" : "Search Products",
    };
  };

  const handleSend = (text: string) => {
    const clean = text.trim();
    if (!clean) return;
    const userId = `usr-${idRef.current++}`;
    const botId = `bot-${idRef.current++}`;
    setMessages((prev) => [
      ...prev,
      { id: userId, sender: "user", text: clean, time: isAr ? "الآن" : "Now" },
      replyFor(clean, botId),
    ]);
    setDraft("");
  };

  const quickChips = [
    { icon: Search, ar: "البحث عن دواء أو منتج", en: "Search Medicine" },
    { icon: FileText, ar: "طلب روشتة", en: "Prescription" },
    { icon: Truck, ar: "متابعة طلب", en: "Track Order" },
    { icon: ShieldCheck, ar: "خدمات التأمين", en: "Insurance" },
    { icon: MapPin, ar: "مواعيد وعناوين الفروع", en: "Branches & Hours" },
  ];

  return (
    <>
      {/* Floating Circular Launcher matching Figma 1:28929 */}
      <Button
        type="button"
        variant="info"
        size="icon-lg"
        aria-label={isAr ? "مساعد آل عمران" : "Al-Omran Assistant"}
        onClick={() => setOpen((o) => !o)}
        className={`fixed bottom-20 inset-e-4 z-50 size-13 rounded-full shadow-(--shadow-elevated) lg:bottom-6 lg:inset-e-6 ${open ? "" : "max-lg:hidden"}`}
      >
        {open ? <X className="size-5" /> : <MessageCircle className="size-6" />}
      </Button>

      {/* Clean White Chat Window matching Figma 1:28929 */}
      {open ? (
        <Card className="fixed bottom-36 inset-e-4 z-50 flex h-120 w-[calc(100vw-2rem)] max-w-92 flex-col gap-0 overflow-hidden rounded-2xl border border-border bg-card p-0 shadow-(--shadow-elevated) lg:bottom-22 lg:inset-e-6">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-border bg-card px-4 py-3">
            <div className="flex items-center gap-2.5">
              <span className="flex size-9 items-center justify-center overflow-hidden rounded-full border border-border bg-secondary p-1">
                <Image
                  src="/images/logo-header.webp"
                  alt=""
                  width={36}
                  height={20}
                  className="h-5 w-auto object-contain dark:hidden"
                />
                <Image
                  src="/images/logo-footer.webp"
                  alt=""
                  width={36}
                  height={20}
                  className="hidden h-5 w-auto object-contain dark:block"
                />
              </span>
              <div className="flex flex-col">
                <span className="text-sm font-bold text-primary">
                  {isAr ? "مساعد آل عمران" : "Al-Omran Assistant"}
                </span>
                <span className="text-[11px] text-muted-foreground">
                  {isAr ? "معاك لمساعدتك في أي وقت" : "Here to help anytime"}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                aria-label={isAr ? "تصغير" : "Minimize"}
                onClick={() => setOpen(false)}
              >
                <Minus className="size-4" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                aria-label={isAr ? "إغلاق" : "Close"}
                onClick={() => setOpen(false)}
              >
                <X className="size-4" />
              </Button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex flex-1 flex-col gap-3 overflow-y-auto bg-background/60 p-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex max-w-[88%] flex-col gap-1.5 ${
                  msg.sender === "user" ? "self-end items-end" : "self-start items-start"
                }`}
              >
                <div
                  className={`rounded-xl px-3.5 py-2.5 text-xs leading-5 ${
                    msg.sender === "user"
                      ? "bg-primary text-primary-foreground"
                      : "border border-border bg-card text-foreground shadow-2xs"
                  }`}
                >
                  <p>{msg.text}</p>
                  {msg.actionHref && msg.actionLabel ? (
                    <Button asChild size="xs" variant="secondary" className="mt-2 w-fit">
                      <Link href={msg.actionHref} onClick={() => setOpen(false)}>
                        {msg.actionLabel}
                      </Link>
                    </Button>
                  ) : null}
                </div>
                <span className="px-1 text-[10px] text-subtle-foreground">
                  {msg.time}
                </span>
              </div>
            ))}

            <div className="flex flex-col gap-2 pt-1">
              <span className="text-[11px] font-medium text-muted-foreground">
                {isAr ? "اختيارات سريعة:" : "Quick actions:"}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {quickChips.map((chip) => {
                  const Icon = chip.icon;
                  const label = isAr ? chip.ar : chip.en;
                  return (
                    <Button
                      key={chip.en}
                      type="button"
                      size="xs"
                      variant="outline"
                      className="h-8 gap-1.5 rounded-full bg-card px-3 text-[11px] text-foreground hover:border-info hover:bg-secondary hover:text-primary"
                      onClick={() => handleSend(label)}
                    >
                      <Icon className="size-3 text-info" />
                      <span>{label}</span>
                    </Button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend(draft);
            }}
            className="flex items-center gap-2 border-t border-border bg-card p-3"
          >
            <Input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={isAr ? "اكتب رسالتك هنا..." : "Type your message here..."}
              className="h-9 text-xs"
            />
            <Button
              type="submit"
              size="icon-sm"
              variant="info"
              aria-label={isAr ? "إرسال" : "Send"}
            >
              <Send className="size-4 rtl:rotate-180" />
            </Button>
          </form>
        </Card>
      ) : null}
    </>
  );
}
