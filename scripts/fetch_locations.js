
const fs = require("fs");
const path = require("path");

const API_URL =
  "https://data.mef.gov.kh/api/v1/public-datasets/pd_68e370856a965e00074a5e7b/json";

const PAGE_SIZE = 200;
const OUTPUT_DIR = path.join(__dirname, "location_output");

const delay = (ms) =>
  new Promise((resolve) => setTimeout(resolve, ms));


async function fetchPage(page) {
  const url = `${API_URL}?page=${page}&page_size=${PAGE_SIZE}`;
  const maxRetries = 8;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const response = await fetch(url);

      if (response.status === 429 || response.status >= 500) {
        const retryAfter = Number(response.headers.get("retry-after"));

        const waitTime =
          retryAfter > 0
            ? retryAfter * 1000
            : Math.min(5000 * Math.pow(2, attempt - 1), 60000);

        console.log(
          `Page ${page}: HTTP ${response.status}. ` +
          `Waiting ${waitTime / 1000} seconds before retry ${attempt}/${maxRetries}...`
        );

        if (attempt === maxRetries) {
          throw new Error(`API request failed on page ${page}: HTTP ${response.status}`);
        }

        await delay(waitTime);
        continue;
      }

      if (!response.ok) {
        throw new Error(
          `API request failed on page ${page}: HTTP ${response.status}`
        );
      }

      return await response.json();
    } catch (error) {
      if (attempt === maxRetries) throw error;

      if (error.message.includes("API request failed")) {
        throw error;
      }

      const waitTime = Math.min(
        5000 * Math.pow(2, attempt - 1),
        60000
      );

      console.log(
        `Page ${page}: Network error. Waiting ${waitTime / 1000} seconds before retry...`
      );

      await delay(waitTime);
    }
  }

  throw new Error(`Unable to retrieve page ${page}`);
}


function inspectData(items) {
  const levels = [
    ["province", "province_code", "province_kh", "province_en"],
    ["district", "district_code", "district_kh", "district_en"],
    ["commune", "commune_code", "commune_kh", "commune_en"],
    ["village", "village_code", "village_kh", "village_en"],
  ];

  const report = {
    total_rows: items.length,
    unique_codes: {},
    duplicate_codes: {},
    incomplete_codes: {},
    conflicting_parents: {},
    missing_names: {},
  };

  for (const [level, codeField, khField, enField] of levels) {
    const codeMap = new Map();
    const parentMap = new Map();
    const duplicates = new Map();
    const incomplete = [];
    const missingNames = [];

    for (const item of items) {
      const code = String(item[codeField] || "").trim();

      if (!code) {
        incomplete.push(item);
        continue;
      }

      if (codeMap.has(code)) {
        duplicates.set(code, (duplicates.get(code) || 1) + 1);
      } else {
        codeMap.set(code, true);
      }

      if (!item[khField] || !item[enField]) {
        missingNames.push({
          code,
          name_kh: item[khField],
          name_en: item[enField],
        });
      }

      const parentField = {
        province: null,
        district: "province_code",
        commune: "district_code",
        village: "commune_code",
      }[level];

      if (parentField) {
        const parentCode = String(item[parentField] || "");

        if (
          parentMap.has(code) &&
          parentMap.get(code) !== parentCode
        ) {
          if (!report.conflicting_parents[level]) {
            report.conflicting_parents[level] = [];
          }

          report.conflicting_parents[level].push({
            code,
            parent_1: parentMap.get(code),
            parent_2: parentCode,
          });
        } else {
          parentMap.set(code, parentCode);
        }
      }
    }

    report.unique_codes[level] = codeMap.size;
    report.duplicate_codes[level] = Object.fromEntries(duplicates);
    report.incomplete_codes[level] = incomplete.length;
    report.missing_names[level] = missingNames;
  }

  return report;
}

async function main() {
  try {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });

    console.log("Starting MEF Location API retrieval...");

    const firstPage = await fetchPage(1);

    const totalItems = firstPage.total_items;
    const totalPages = firstPage.total_pages;

    if (!Array.isArray(firstPage.items)) {
      throw new Error("Unexpected API response: items is not an array.");
    }

    console.log(`Total records: ${totalItems}`);
    console.log(`Total pages: ${totalPages}`);
    console.log(`Page size: ${PAGE_SIZE}`);

    const allItems = [...firstPage.items];

    for (let page = 2; page <= totalPages; page++) {
      const data = await fetchPage(page);

      if (!Array.isArray(data.items)) {
        throw new Error(`Invalid items on page ${page}`);
      }

      allItems.push(...data.items);

      console.log(
        `Page ${page}/${totalPages} retrieved. Total: ${allItems.length}`
      );

      // Small pause to avoid sending requests too quickly.
      await delay(2000);
    }

    if (allItems.length !== totalItems) {
      throw new Error(
        `Record count mismatch: expected ${totalItems}, received ${allItems.length}`
      );
    }

    const report = inspectData(allItems);

    fs.writeFileSync(
      path.join(OUTPUT_DIR, "locations_raw.json"),
      JSON.stringify(allItems, null, 2),
      "utf8"
    );

    fs.writeFileSync(
      path.join(OUTPUT_DIR, "locations_report.json"),
      JSON.stringify(report, null, 2),
      "utf8"
    );

    console.log("\nRetrieval completed successfully.");
    console.log("Total records:", allItems.length);
    console.log("Unique codes:", report.unique_codes);
    console.log("Output directory:", OUTPUT_DIR);
    console.log("Data-quality report saved.");
  } catch (error) {
    console.error("\nRetrieval failed:", error.message);
    process.exitCode = 1;
  }
}

main();
