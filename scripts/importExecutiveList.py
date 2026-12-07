import json
import re
import sys
from pathlib import Path

from openpyxl import load_workbook


source = Path(sys.argv[1])
destination = Path("src/data/employeeAllocations.json")
sheet = load_workbook(source, data_only=True, read_only=True)["Executives"]

source_rows = [
    row
    for row in sheet.iter_rows(min_row=3, values_only=True)
    if any(value is not None for value in row)
]
if len(source_rows) != 89:
    raise ValueError(f"Expected exactly 89 employees, received {len(source_rows)}")

avatar_counts = {"male": 0, "female": 0}
allocations = []
for number, (_, raw_name, raw_gender) in enumerate(source_rows, start=1):
    name = re.sub(r"\s+", " ", str(raw_name or "")).strip()
    gender_code = str(raw_gender or "").strip().lower()
    if not name:
        raise ValueError(f"Employee {number} has no name")
    if gender_code not in {"m", "f"}:
        raise ValueError(f"Employee {number} has invalid gender: {raw_gender!r}")

    gender = "male" if gender_code == "m" else "female"
    avatar_counts[gender] += 1
    avatar_number = (avatar_counts[gender] - 1) % 15 + 1
    allocations.append(
        {
            "number": number,
            "employeeId": f"EXEC{number:03d}",
            "employeeName": name,
            "gender": gender,
            "avatar": f"/assets/avatars/{gender}/{gender}-{avatar_number:02d}.png",
        }
    )

destination.write_text(
    json.dumps(allocations, ensure_ascii=False, indent=2) + "\n",
    encoding="utf-8",
)
print(
    f"Imported {len(allocations)} employees: "
    f"{avatar_counts['male']} male and {avatar_counts['female']} female"
)
