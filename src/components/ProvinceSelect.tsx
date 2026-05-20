import { provincesByRegion } from "@/data/vietnamProvinces";

interface Props {
  name?: string;
  defaultValue?: string;
  required?: boolean;
  className?: string;
  id?: string;
}

/**
 * Dropdown tỉnh/thành Việt Nam (34 tỉnh sau sáp nhập 2025).
 * Group theo miền Bắc/Trung/Nam để dễ tìm.
 */
export default function ProvinceSelect({
  name = "city",
  defaultValue = "",
  required,
  className = "input",
  id,
}: Props) {
  const grouped = provincesByRegion();
  return (
    <select
      id={id}
      name={name}
      defaultValue={defaultValue}
      required={required}
      className={className}
    >
      <option value="" disabled>
        — Chọn Tỉnh / Thành phố —
      </option>
      <optgroup label="Miền Bắc">
        {grouped["Bắc"].map((p) => (
          <option key={p.value} value={p.value}>
            {p.label}
          </option>
        ))}
      </optgroup>
      <optgroup label="Miền Trung">
        {grouped["Trung"].map((p) => (
          <option key={p.value} value={p.value}>
            {p.label}
          </option>
        ))}
      </optgroup>
      <optgroup label="Miền Nam">
        {grouped["Nam"].map((p) => (
          <option key={p.value} value={p.value}>
            {p.label}
          </option>
        ))}
      </optgroup>
    </select>
  );
}
