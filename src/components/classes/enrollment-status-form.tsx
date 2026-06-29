"use client";

import { ENROLLMENT_STATUS_LABELS, type EnrollmentStatus } from "@/lib/constants";
import { NativeSelect } from "@/components/ui/native-select";

type EnrollmentStatusFormProps = {
  action: (formData: FormData) => void;
  defaultStatus: EnrollmentStatus;
};

export function EnrollmentStatusForm({
  action,
  defaultStatus,
}: EnrollmentStatusFormProps) {
  return (
    <form action={action}>
      <NativeSelect
        name="status"
        defaultValue={defaultStatus}
        onChange={(event) => event.currentTarget.form?.requestSubmit()}
      >
        {Object.entries(ENROLLMENT_STATUS_LABELS).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </NativeSelect>
    </form>
  );
}
