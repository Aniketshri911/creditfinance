"use client";

import { useEffect } from "react";

export interface AttributionData {
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  utm_content: string;
  aff_id: string;
  sub_aff_id: string;
  tid: string;
}

const STORAGE_KEY = "cf_attribution";

export function getAttribution(): AttributionData {
  if (typeof window === "undefined") {
    return {
      utm_source: "Organic",
      utm_medium: "",
      utm_campaign: "",
      utm_content: "",
      aff_id: "",
      sub_aff_id: "",
      tid: "",
    };
  }
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        utm_source: parsed.utm_source || "Organic",
        utm_medium: parsed.utm_medium || "",
        utm_campaign: parsed.utm_campaign || "",
        utm_content: parsed.utm_content || "",
        aff_id: parsed.aff_id || "",
        sub_aff_id: parsed.sub_aff_id || "",
        tid: parsed.tid || "",
      };
    }
  } catch {}
  return {
    utm_source: "Organic",
    utm_medium: "",
    utm_campaign: "",
    utm_content: "",
    aff_id: "",
    sub_aff_id: "",
    tid: "",
  };
}

export function UtmTracker() {
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const hasUtm =
      params.has("utm_source") ||
      params.has("utm_medium") ||
      params.has("utm_campaign") ||
      params.has("aff_id") ||
      params.has("sub_aff_id") ||
      params.has("aff_sub") ||
      params.has("tid") ||
      params.has("click_id") ||
      params.has("clickid") ||
      params.has("p1") ||
      params.has("p2") ||
      params.has("p3") ||
      params.has("source");

    if (hasUtm) {
      const rawSourceParam = params.get("source") || "";
      const strippedSourceSuffix = rawSourceParam.replace(/^CF55_/i, "").trim();
      const data: AttributionData = {
        utm_source:
          params.get("utm_source") ||
          (rawSourceParam ? "affiliate" : params.get("aff_id") || params.get("p2") ? "affiliate" : "Organic"),
        utm_medium: params.get("utm_medium") || "",
        utm_campaign: params.get("utm_campaign") || "",
        utm_content: params.get("utm_content") || "",
        aff_id: params.get("aff_id") || params.get("p2") || "",
        sub_aff_id:
          params.get("sub_aff_id") ||
          params.get("aff_sub") ||
          params.get("p3") ||
          strippedSourceSuffix ||
          "",
        tid: params.get("tid") || params.get("click_id") || params.get("clickid") || params.get("p1") || params.get("cid") || "",
      };
      try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      } catch {}
    } else if (!sessionStorage.getItem(STORAGE_KEY)) {
      try {
        sessionStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            utm_source: "Organic",
            utm_medium: "",
            utm_campaign: "",
            utm_content: "",
            aff_id: "",
            sub_aff_id: "",
            tid: "",
          })
        );
      } catch {}
    }
  }, []);

  return null;
}
