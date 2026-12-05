
import { z } from "zod";

import {
  AUDIT_ACTIONS,
  AUDIT_ENTITIES,
} from "./audit.types";

export const auditLogFiltersSchema = z
  .object({
    action: z
      .enum(AUDIT_ACTIONS)
      .optional(),

    entityType: z
      .enum(AUDIT_ENTITIES)
      .optional(),

    actorId: z
      .uuid()
      .optional(),

    entityId: z
      .string()
      .trim()
      .min(1)
      .max(100)
      .optional(),

    dateFrom: z
      .iso.datetime({ offset: true })
      .optional(),

    dateTo: z
      .iso.datetime({ offset: true })
      .optional(),

    page: z
      .coerce.number()
      .int()
      .min(1)
      .max(10000)
      .default(1),

    pageSize: z
      .coerce.number()
      .int()
      .min(1)
      .max(100)
      .default(20),
  })
  .strict()
  .superRefine((data, context) => {
    if (data.dateFrom && data.dateTo) {
      const start = new Date(data.dateFrom);
      const end = new Date(data.dateTo);

      if (start > end) {
        context.addIssue({
          code: "custom",
          path: ["dateTo"],
          message:
            "A data final deve ser igual ou posterior a data inicial.",
        });
      }
    }
  });

export const auditLogIdSchema = z.uuid();

export type AuditLogFilters = z.infer<
  typeof auditLogFiltersSchema
>;
