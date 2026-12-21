import type { ReactNode } from "react";
import type { Lang, Route } from "../config";
import { en } from "./en";
import { es } from "./es";
import { it } from "./it";

export type InfoRoute = Exclude<Route, "home" | "search" | "deals" | "list">;
export type PagesCopy = Record<InfoRoute, { title: string; description: string; body: ReactNode }>;

/** Long texts, kept apart from src/i18n/ui because they never reach the browser bundle. */
export const pages: Record<Lang, PagesCopy> = { it, en, es };
