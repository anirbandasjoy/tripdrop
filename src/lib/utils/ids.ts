import { z } from "zod";

export const newId = () => crypto.randomUUID();

export const idSchema = z.uuid({ message: "Invalid identifier" });
