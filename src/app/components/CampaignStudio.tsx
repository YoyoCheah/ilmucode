"use client";

import { useState } from "react";
import { useLang } from "@/lib/i18n";

const control = "w-full rounded-lg border border-neutral-300 bg-white px-2 py-2 text-sm";
const button = "rounded-lg bg-neutral-900 px-3 py-2 text-sm font-medium text-white disabled:opacity-50";
const panel = "mt-4 space-y-3 rounded-xl border border-neutral-200 bg-white p-4";

export default function CampaignStudio({ id }: { id: string }) {
  const { t, lang } = useLang();
  const [autoStudio, setAutoStudio] = useState(false);
  const [format, setFormat] = useState("ideas");
  const [tone, setTone] = useState("natural");
  const [language, setLanguage] = useState(lang === "zh" ? "Chinese" : "English");
  const [notes, setNotes] = useState("");
  const [content, setContent] = useState("");
  const [generation, setGeneration] = useState("");
  const [generating, setGenerating] = useState(false);
  const endpoint = "/api/deals/" + id + "/studio";

  function openYoyo(body: string) {
    const transfer = { version: 1, campaign: id, title: "BriefCheck campaign script", body: body.slice(0, 12000), returnUrl: window.location.origin + "/deal/" + encodeURIComponent(id) };
    window.location.assign("https://yoyo-creator-studio.vercel.app/#briefcheck=" + encodeURIComponent(JSON.stringify(transfer)));
  }

  async function generate() {
    setGenerating(true);
    setGeneration("");
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ format, tone, language, notes }),
      });
      const result = await response.json();
      if (response.ok) { setContent(result.content); if (autoStudio && format === "script") openYoyo(result.content); }
      else if (result.error === "missingBrief") setGeneration("Add the brand brief below or import the campaign chat first.");
      else if (result.error === "billing") setGeneration("The AI quota is unavailable.");
      else setGeneration("Could not generate content. Try again.");
    } catch {
      setGeneration("Could not generate content. Try again.");
    } finally {
      setGenerating(false);
    }
  }

  return (
    <>
      <section className={panel}>
        <h2 className="font-semibold">{t("AI content assistant")}</h2>
        <div className="grid grid-cols-3 gap-2 text-xs">
          <label>{t("Format")}
            <select className={control} value={format} onChange={(event) => setFormat(event.target.value)}>
              <option value="ideas">{t("Post ideas")}</option>
              <option value="script">{t("Video script")}</option>
              <option value="caption">{t("Caption")}</option>
            </select>
          </label>
          <label>{t("Tone")}
            <select className={control} value={tone} onChange={(event) => setTone(event.target.value)}>
              <option value="natural">{t("Natural")}</option>
              <option value="malaysian">{t("Malaysian style")}</option>
              <option value="playful">{t("Playful")}</option>
              <option value="professional">{t("Professional")}</option>
            </select>
          </label>
          <label>{t("Draft language")}
            <select className={control} value={language} onChange={(event) => setLanguage(event.target.value)}>
              <option value="Chinese">中文</option>
              <option value="English">English</option>
              <option value="Bahasa Melayu">Bahasa Melayu</option>
            </select>
          </label>
        </div>
        <label className="block text-xs">{t("Extra brief or chosen idea")}
          <textarea className={control} rows={3} maxLength={1500} value={notes}
            onChange={(event) => setNotes(event.target.value)} />
        </label>
        <button type="button" className={button} disabled={generating} onClick={generate}>
          {t(generating ? "Generating…" : "Generate")}
        </button>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={autoStudio} onChange={(e) => setAutoStudio(e.target.checked)} />
          {lang === "zh" ? "生成视频脚本后自动去 Yoyo 继续创作" : "Continue in Yoyo after generating a video script"}
        </label>
        {content && <button type="button" className={button} onClick={() => openYoyo(content)}>
          {lang === "zh" ? "去 Yoyo 继续创作" : "Continue in Yoyo Creator Studio"}
        </button>}
        {generation && <p role="status" className="text-sm">{t(generation)}</p>}
        {content && <label className="block text-xs">{t("Editable draft")}
          <textarea className={control} rows={12} value={content} onChange={(event) => setContent(event.target.value)} />
        </label>}
      </section>
    </>
  );
}
