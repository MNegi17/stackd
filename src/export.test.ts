import { it, expect } from "vitest";
import { unzipSync, strFromU8 } from "fflate";
import { excelWorkbook } from "./export";
import { emptyData } from "./model";
it("exports valid workbook parts, Indian dates, numeric INR and safe string values", () => {
  const data = emptyData();
  data.transactions = [
    {
      id: "t",
      name: '=CMD("bad") & <test>',
      type: "expense",
      amount: 125000.25,
      date: "2026-12-05",
    },
  ];
  const parts = unzipSync(excelWorkbook(data.transactions, data));
  expect(Object.keys(parts)).toHaveLength(6);
  const sheet = strFromU8(parts["xl/worksheets/sheet1.xml"]);
  expect(sheet).toContain("05/12/2026");
  expect(sheet).toContain("<v>125000.25</v>");
  expect(sheet).toContain("&amp; &lt;test&gt;");
  expect(sheet).not.toContain("<f>");
  expect(strFromU8(parts["xl/styles.xml"])).toContain("₹");
});
