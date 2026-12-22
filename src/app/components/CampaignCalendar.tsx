"use client";

import { useState } from "react";
import Link from "next/link";
import { useLang } from "@/lib/i18n";

type Campaign = {
  id: string;
  client_name: string;
  shoot_date?: string | null;
  submission_deadline?: string | null;
};

function dateKey(year: number, month: number, day: number) {
  return [year, String(month + 1).padStart(2, "0"), String(day).padStart(2, "0")].join("-");
}

export default function CampaignCalendar({ cards }: { cards: Campaign[] }) {
  const { t, lang } = useLang();
  const today = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Kuala_Lumpur" }).format(new Date());
  const [year, setYear] = useState(Number(today.slice(0, 4)));
  const [month, setMonth] = useState(Number(today.slice(5, 7)) - 1);
  const [selected, setSelected] = useState<string | null>(null);
  const events = cards.flatMap((card) => [
    { card, date: card.shoot_date, kind: "shoot" },
    { card, date: card.submission_deadline, kind: "deadline" },
  ]).filter((event) => event.date).sort((a, b) => a.date!.localeCompare(b.date!));
  const count = new Date(year, month + 1, 0).getDate();
  const offset = (new Date(year, month, 1).getDay() + 6) % 7;
  const visible = selected
    ? events.filter((event) => event.date === selected)
    : events.filter((event) => event.date!.startsWith(dateKey(year, month, 1).slice(0, 7)));
  const unscheduled = cards.filter((card) => !card.shoot_date || !card.submission_deadline);

  function moveMonth(delta: number) {
    const next = new Date(year, month + delta, 1);
    setYear(next.getFullYear());
    setMonth(next.getMonth());
    setSelected(null);
  }

  return (
    <section className="mt-4 space-y-4">
      <h1 className="text-lg font-semibold">{t("Calendar")}</h1>
      <div className="rounded-xl border border-neutral-200 bg-white p-3">
        <div className="mb-3 flex items-center justify-between">
          <button aria-label={t("Previous month")} className="h-10 w-10 rounded-lg border" onClick={() => moveMonth(-1)}>‹</button>
          <h2 className="font-semibold">{new Intl.DateTimeFormat(lang === "zh" ? "zh-CN" : "en-MY", { month: "long", year: "numeric" }).format(new Date(year, month, 1))}</h2>
          <button aria-label={t("Next month")} className="h-10 w-10 rounded-lg border" onClick={() => moveMonth(1)}>›</button>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center">
          {(lang === "zh" ? ["一", "二", "三", "四", "五", "六", "日"] : ["M", "T", "W", "T", "F", "S", "S"]).map((label, index) => <span key={index} className="text-xs text-neutral-500">{label}</span>)}
          {Array.from({ length: offset }, (_, index) => <span key={"blank-" + index} />)}
          {Array.from({ length: count }, (_, index) => {
            const day = index + 1;
            const date = dateKey(year, month, day);
            const dayEvents = events.filter((event) => event.date === date);
            return <button key={date} aria-label={date} aria-pressed={selected === date}
              onClick={() => setSelected(selected === date ? null : date)}
              className={`relative flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-lg text-sm ${selected === date ? "bg-neutral-900 text-white" : date === today ? "border border-neutral-500" : "bg-neutral-50"}`}>
              {day}
              <span className="flex gap-1">
                {dayEvents.some((event) => event.kind === "shoot") && <span className="h-2 w-2 rounded-full bg-blue-500" />}
                {dayEvents.some((event) => event.kind === "deadline") && <span className="h-2 w-2 rounded-full bg-rose-500" />}
              </span>
            </button>;
          })}
        </div>
        <div className="mt-3 flex gap-3 text-xs text-neutral-600">
          <span><span className="text-blue-500">●</span> {t("Expected filming date")}</span>
          <span><span className="text-rose-500">●</span> {t("Submission deadline")}</span>
        </div>
      </div>
      <div className="space-y-2">
        <h2 className="text-sm font-semibold">{selected ?? t("This month's schedule")}</h2>
        {visible.length ? visible.map(({ card, date, kind }) => (
          <Link key={card.id + kind} href={"/deal/" + card.id} className="flex items-center gap-3 rounded-xl border border-neutral-200 bg-white p-3">
            <span className={`w-1 self-stretch rounded ${kind === "shoot" ? "bg-blue-500" : "bg-rose-500"}`} />
            <span className="flex-1 font-medium">{card.client_name}<span className="block text-xs font-normal text-neutral-600">{t(kind === "shoot" ? "Expected filming date" : "Submission deadline")}</span></span>
            <span className="text-xs">{date}</span>
          </Link>
        )) : <p className="text-sm text-neutral-600">{t("No dates scheduled.")}</p>}
      </div>
      {unscheduled.length > 0 && (
        <div className="space-y-2">
          <h2 className="text-sm font-semibold">{t("Campaigns needing dates")}</h2>
          {unscheduled.map((card) => <Link key={card.id} href={"/deal/" + card.id} className="flex justify-between rounded-xl border border-neutral-200 bg-white p-3 text-sm">
            <span>{card.client_name}</span><span className="text-neutral-600">{t("Set dates")} ›</span>
          </Link>)}
        </div>
      )}
    </section>
  );
}
