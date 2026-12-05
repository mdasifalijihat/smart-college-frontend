"use client";
import { useForm } from "@tanstack/react-form";
import { useId } from "react";
import { Button } from "./button";
import { Input } from "./input";
import { Label } from "./label";
export type Field = {
  name: string;
  label: string;
  type?: string;
  initial?: string;
  options?: { value: string; label: string }[];
  optional?: boolean;
  min?: number;
  max?: number;
  step?: number | string;
  maxLength?: number;
  autoComplete?: string;
};
export function ResourceForm({
  fields,
  label,
  onSubmit,
  pending = false,
}: {
  fields: Field[];
  label: string;
  onSubmit: (values: Record<string, string>) => Promise<unknown>;
  pending?: boolean;
}) {
  const formId = useId();
  const form = useForm({
    defaultValues: Object.fromEntries(
      fields.map((field) => [field.name, field.initial ?? ""]),
    ),
    onSubmit: async ({ value, formApi }) => {
      try {
        await onSubmit(value);
        formApi.reset();
      } catch {
        /* The caller displays the request or validation error. */
      }
    },
  });
  return (
    <form
      className="form"
      onSubmit={(event) => {
        event.preventDefault();
        void form.handleSubmit();
      }}
    >
      {fields.map((config) => (
        <form.Field key={config.name} name={config.name}>
          {(field) => {
            const common = {
              id: formId + "-" + field.name,
              name: field.name,
              value: field.state.value,
              onBlur: field.handleBlur,
              onChange: (
                event: React.ChangeEvent<
                  HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
                >,
              ) => field.handleChange(event.target.value),
              required: !config.optional,
            };
            return (
              <div className="field">
                <Label htmlFor={common.id}>{config.label}</Label>
                {config.options ? (
                  <select {...common}>
                    <option value="">
                      {config.optional ? "Any / none" : "Select an option"}
                    </option>
                    {config.options.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                ) : config.type === "textarea" ? (
                  <textarea {...common} maxLength={config.maxLength} rows={4} />
                ) : (
                  <Input
                    {...common}
                    type={config.type ?? "text"}
                    min={config.min}
                    max={config.max}
                    step={config.step}
                    maxLength={config.maxLength}
                    autoComplete={config.autoComplete}
                  />
                )}
              </div>
            );
          }}
        </form.Field>
      ))}
      <form.Subscribe selector={(state) => state.isSubmitting}>
        {(submitting) => (
          <Button type="submit" disabled={pending || submitting}>
            {submitting ? "Saving…" : label}
          </Button>
        )}
      </form.Subscribe>
    </form>
  );
}
