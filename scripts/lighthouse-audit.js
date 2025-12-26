import lighthouse from "lighthouse";
import puppeteer from "puppeteer";
import fs from "fs";

(async () => {
  const browser = await puppeteer.launch({ 
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"]
  });
  const url = "http://localhost:5000";

  const { lhr } = await lighthouse(url, {
    port: (new URL(browser.wsEndpoint())).port,
    output: "json",
    logLevel: "info"
  });

  fs.writeFileSync("lighthouse-report.json", JSON.stringify(lhr, null, 2));
  await browser.close();

  console.log("📊 Lighthouse audit complete → lighthouse-report.json");
})();
