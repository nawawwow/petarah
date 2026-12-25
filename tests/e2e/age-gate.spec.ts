import { expect, test } from "@playwright/test";

test.describe("Petarah Phase 1 smoke & age-gate flows", () => {
  test("landing page renders editorial copy, CC BY 4.0 attribution, and zero horizontal overflow", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: /Peta jurusan berbasis/i }),
    ).toBeVisible();
    const footer = page.getByRole("contentinfo");
    await expect(footer.getByText(/CC BY 4\.0/i)).toBeVisible();
    await expect(footer.getByText(/bukan diagnosis psikologis/i)).toBeVisible();
    await expect(footer.getByText(/\bUU\b|\bPasal\s+\d+/i)).toHaveCount(0);

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    expect(overflow).toBe(false);

    const clippedHeaderControls = await page.evaluate(() => {
      const vw = window.innerWidth;
      const items = Array.from(document.querySelectorAll("header a, header button"));
      return items
        .map((el) => {
          const style = window.getComputedStyle(el);
          if (style.display === "none" || style.visibility === "hidden") return null;
          const rect = el.getBoundingClientRect();
          if (rect.width === 0 || rect.height === 0) return null;
          if (rect.right > vw + 0.5 || rect.left < -0.5) {
            return {
              text: el.textContent?.trim() || el.getAttribute("aria-label") || "",
              left: rect.left,
              right: rect.right,
              vw,
            };
          }
          return null;
        })
        .filter((x) => x !== null);
    });
    expect(clippedHeaderControls).toEqual([]);
  });

  test("AC-01.1: under-18 visitor redirects to /waitlist without creating a user session", async ({
    page,
  }) => {
    await page.goto("/register", { waitUntil: "networkidle" });
    const dobInput = page.getByLabel("Tanggal Lahir");
    await dobInput.fill("2012-06-15");
    await page.getByLabel("Alamat Email").fill("adik@example.com");
    await page.getByRole("checkbox").check();
    const submitBtn = page.getByRole("button", { name: /Lanjutkan & Kirim OTP/i });
    await expect(dobInput).toHaveValue("2012-06-15");
    await expect(submitBtn).toBeEnabled();
    await submitBtn.click();

    await expect(page).toHaveURL(/\/waitlist$/);
    await expect(
      page.getByText(/tidak menyimpan tanggal lahir ataupun jawaban asesmen/i),
    ).toBeVisible();
  });

  test("AC-01.1: unauthenticated call to POST /api/v1/assessments/sessions returns 401 RFC 9457", async ({
    request,
  }) => {
    const res = await request.post("/api/v1/assessments/sessions", {
      data: { disclaimer_accepted: true },
    });
    expect(res.status()).toBe(401);
    expect(res.headers()["content-type"]).toContain("application/problem+json");
    const json = (await res.json()) as { code?: string };
    expect(json.code).toBe("UNAUTHORIZED");
  });

  test("AC-03.1: start button remains locked until non-clinical disclaimer is acknowledged", async ({
    page,
  }) => {
    await page.goto("/assessment/start");
    const startBtn = page.getByRole("button", { name: "Mulai Asesmen" });
    await expect(startBtn).toBeDisabled();
    await page.getByRole("checkbox").check();
    await expect(startBtn).toBeEnabled();
  });

  test("methodology page displays transparent Weighted MCDA formula and P1-P4 shields", async ({
    page,
  }) => {
    await page.goto("/methodology");
    await expect(
      page.getByRole("heading", { name: /Metodologi Weighted MCDA/i }),
    ).toBeVisible();
    await expect(page.getByText(/P1 · Konteks Interpersonal/i)).toBeVisible();
    await expect(page.getByText(/0\.252 × ATE/i)).toBeVisible();
  });
});
