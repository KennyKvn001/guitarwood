// Copyright 2026 Earwood
import { createContext } from "react";

export const SongContext = createContext<(file?: File) => void>(() => {});
