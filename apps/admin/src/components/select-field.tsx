import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
export type SelectOption = { value: string; label: string };
export function SelectField({
  value,
  onValueChange,
  options,
  placeholder,
  label,
  required,
}: {
  value: string;
  onValueChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  label?: string;
  required?: boolean;
}) {
  return (
    <Select value={value} onValueChange={onValueChange} required={required}>
      <SelectTrigger
        aria-label={label}
        className="w-full data-[size=default]:h-11"
      >
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
