"use client";
import { useState } from "react";
import { githubHeatDays, toWeeks } from "@/lib/aggregate";
import type { GhCommit, GhDay } from "@/lib/types";
import { EmptyMessage, ErrorMessage, Hint } from "@/components";
import { Heatmap } from "./Heatmap";

type Detail =
  | { state: "idle" }
  | { state: "loading"; date: string }
  | { state: "ok"; date: string; items: GhCommit[]; sample: boolean }
  | { state: "error"; date: string; message: string };

export function GithubActivity({
  // ここから
)}