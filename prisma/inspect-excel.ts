import * as path from "path";
import * as XLSX from "xlsx";

const filePath = path.join(
  process.cwd(),
  "Image",
  "DESCRIPTION DES TACHES AVEC LES HEURES ALADJ.xlsx"
);
const workbook = XLSX.readFile(filePath);
const sheetName = workbook.SheetNames[0];
console.log("Sheet names:", workbook.SheetNames);
const sheet = workbook.Sheets[sheetName];
const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
  defval: "",
});
console.log("Row count:", rows.length);
if (rows.length > 0) {
  console.log("First row keys:", Object.keys(rows[0]));
  console.log("First 3 rows:");
  console.log(JSON.stringify(rows.slice(0, 3), null, 2));
}
