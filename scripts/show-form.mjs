// 印出表單的前幾欄（檢查用）：node scripts/show-form.mjs [表單.xlsx]
import ExcelJS from 'exceljs';
import { FORM_PATH } from './paths.mjs';

const wb = new ExcelJS.Workbook();
await wb.xlsx.readFile(process.argv[2] ?? FORM_PATH);
const ws = wb.getWorksheet('作品表單');
ws.eachRow((r, n) => {
  if (n === 1) return;
  const yt = String(r.getCell(8).text).split('\n')[0].slice(0, 40);
  console.log(String(n - 1).padStart(2), '|', r.getCell(1).text, '|', r.getCell(2).text, '|', r.getCell(3).text, '|', r.getCell(7).text, '|', yt ? 'YT✓' : '—');
});
