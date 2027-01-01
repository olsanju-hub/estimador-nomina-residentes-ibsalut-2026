// Development-only browser test. Requires Playwright and Chromium in the test environment.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const url = process.argv[2] || "http://127.0.0.1:8765/estimador-nomina-residentes-ibsalut-2026/";
const out = process.argv[3] || "/tmp/phase6-artifacts";
fs.mkdirSync(out, { recursive: true });
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || chromium.executablePath(), args: ["--no-sandbox"] });
  try {
    for (const [width, height] of [[320,568],[390,844],[768,1024],[1440,900]]) {
      const page = await browser.newPage({ viewport:{width,height}, isMobile: width<768, hasTouch: width<768, deviceScaleFactor:1 });
      const errors = [];
      page.on("pageerror", e => errors.push(e.message));
      page.on("console", m => { if(m.type()==="error") errors.push(m.text()); });
      await page.goto(url, {waitUntil:"networkidle"});
      assert.equal(await page.locator("#year").inputValue(), "2026");
      assert.equal(await page.locator("#netTotal").textContent().then(s => s.includes("€")), true);
      async function visibleStep(step) {
        if(width<768) {
          await page.locator('.step-tab[data-go-step="'+step+'"]').click();
          assert.equal(await page.locator(".step-panel:visible").count(),1);
          assert.equal(await page.locator('.step-panel[data-step="'+step+'"]').isVisible(),true);
          assert.equal(await page.locator('.step-tab[aria-current="step"]').getAttribute("data-go-step"),step);
        }
        const dimensions = await page.evaluate(() => ({ w:document.documentElement.scrollWidth, inner:innerWidth, h:document.documentElement.scrollHeight, innerH:innerHeight }));
        assert.ok(dimensions.w <= dimensions.inner + 1, JSON.stringify(dimensions));
        if(width<768) assert.ok(dimensions.h <= dimensions.innerH + 1, JSON.stringify(dimensions));
      }
      await visibleStep("data");
      await page.screenshot({path:path.join(out,width+"-data-2026.png")});
      await page.locator('[data-payroll-year="2027"]').click();
      assert.equal(await page.locator("html").getAttribute("data-year"),"2027");
      assert.match(await page.locator("#yearBadge").textContent(),/Estimación 2027/);
      await page.locator("#month").selectOption("6");
      assert.equal(await page.locator("#includeExtra").isChecked(),true);
      await page.locator("#irpf").fill("24");
      await page.locator("#children").selectOption("1");
      assert.equal(await page.locator("#irpf").inputValue(),"24");
      await page.screenshot({path:path.join(out,width+"-data-2027.png")});
      await visibleStep("guards");
      assert.match(await page.locator("#calendarLabel").textContent(),/mayo 2027/i);
      assert.ok(await page.locator(".day.saturday").count());
      assert.ok(await page.locator(".day.sunday").count());
      const dates = page.locator(".day:not(.empty)");
      for(const day of [3,5,8,9,12]) await dates.nth(day-1).click();
      assert.equal(await page.locator(".guard-row").count(),5);
      await page.locator(".guard-compact").first().click();
      let hours = page.locator("[data-guard-hours]").first();
      await hours.fill("");
      await hours.pressSequentially("14");
      await hours.press("Period");
      await hours.pressSequentially("5");
      assert.equal(await hours.inputValue(),"14.5");
      assert.ok(await hours.evaluate(el => document.activeElement===el));
      await hours.press("Tab");
      assert.match(await page.locator(".guard-short-hours").first().textContent(),/14,5|14.5/);
      await page.locator(".guard-compact").first().click();
      await page.screenshot({path:path.join(out,width+"-guards-2027.png")});
      await visibleStep("data");
      await page.locator("#residencyYear").selectOption("R3");
      await visibleStep("guards");
      assert.match(await page.locator(".guard-short-hours").first().textContent(),/14,5|14.5/);
      await visibleStep("result");
      assert.match(await page.locator("#netTotal").textContent(),/€/);
      assert.match(await page.locator("#resultsGrid").textContent(),/Paga extra íntegra/);
      assert.match(await page.locator("#summaryText").textContent(),/2027 provisional/);
      await page.screenshot({path:path.join(out,width+"-result-2027.png")});
      if(width===390) {
        // Test directly that screen output and generated PDF use the same computed value.
        let printed = await page.locator("#netTotal").textContent();
        assert.equal(await page.locator(".print-net strong").textContent(),printed);
        await page.evaluate(() => { window.print = () => {window.printCalled=true}; });
        await page.locator("#printBtn").click();
        assert.equal(await page.evaluate(()=>window.printCalled),true);
        await page.emulateMedia({media:"print"});
        assert.equal(await page.locator("#printSummary").isVisible(),true);
        assert.equal(await page.locator("#payrollForm").isVisible(),false);
        const text = await page.locator("#printSummary").innerText();
        for(const expected of ["Resumen estimativo de nómina","Documento no oficial","Devengos","Deducciones","Total Seguridad Social","Total deducciones","5.ª y siguientes","GuiYo","No sustituye la nómina oficial"]) assert.ok(text.toLowerCase().includes(expected.toLowerCase()),expected);
        await page.pdf({path:path.join(out,"2027.pdf"),format:"A4",preferCSSPageSize:true,printBackground:true});
        await page.emulateMedia({media:"screen"});
        await page.locator("#resetBtn").click();
        await visibleStep("data");
        await page.locator('[data-payroll-year="2026"]').click();
        await page.locator("#month").selectOption("12");
        await visibleStep("result");
        assert.match(await page.locator("#resultsGrid").textContent(),/Paga extra íntegra/);
        await page.emulateMedia({media:"print"});
        assert.equal(await page.locator("#printSummary").isVisible(),true);
        assert.equal(await page.locator("#payrollForm").isVisible(),false);
        assert.equal(await page.locator(".print-net strong").textContent(),await page.locator("#netTotal").textContent());
        assert.match(await page.locator("#printSummary").innerText(),/Resumen estimativo de nómina/);
        await page.pdf({path:path.join(out,"2026.pdf"),format:"A4",preferCSSPageSize:true,printBackground:true});
        await page.emulateMedia({media:"screen"});
        // Missing or invalid guard fields never produce an apparently complete net.
        await visibleStep("guards");
        await page.locator(".day:not(.empty)").nth(2).click();
        await page.locator(".guard-compact").first().click();
        const guardHours=page.locator("[data-guard-hours]").first();
        for(const invalid of ["","-1","25"]) {
          await guardHours.fill(invalid);
          assert.equal(await page.locator("#netTotal").textContent(),"—");
          assert.equal(await page.locator("#printBtn").isDisabled(),true);
        }
        await guardHours.fill("7");
        await guardHours.press("Tab");
        await page.locator("[data-payment-type]").first().selectOption("ordinary");
        assert.equal(await page.locator("#netTotal").textContent(),"—");
        await page.locator('[data-money-field="ordinaryHourlyRate"]').first().fill("0");
        assert.match(await page.locator("#netTotal").textContent(),/€/);
        assert.equal(await page.locator("#printBtn").isDisabled(),false);
        const manifest = await (await page.request.get(new URL("manifest.webmanifest",url).href)).json();
        assert.equal(manifest.display,"standalone");
        for(const icon of manifest.icons) {
          const r=await page.request.get(new URL(icon.src,url).href);
          assert.ok(r.ok());
          const b=await r.body(); const [w,h]=icon.sizes.split("x").map(Number);
          assert.equal(b.readUInt32BE(16),w); assert.equal(b.readUInt32BE(20),h);
        }
        assert.ok((await page.request.get(new URL("assets/apple-touch-icon.png",url).href)).ok());
        assert.ok((await page.request.get(new URL("assets/favicon.svg",url).href)).ok());
      }
      assert.deepEqual(errors,[]);
      console.log(width+"×"+height+": navigation/layout, R and period, manual hours, IRPF, result and console OK");
      await page.close();
    }
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1});
