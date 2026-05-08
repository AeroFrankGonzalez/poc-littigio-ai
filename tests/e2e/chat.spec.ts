import { expect, test } from "@playwright/test";

test("Littigio chat answers with RAG context and keeps follow-up context", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByTestId("littigio-chat")).toBeVisible();
  await expect(page.getByAltText("Littigio")).toBeVisible();
  await expect(page.getByTestId("suggested-question")).toHaveCount(4);

  await page.getByTestId("legal-question-input").fill("¿Qué dice el Código Penal colombiano sobre lesiones personales?");
  await page.getByTestId("submit-question").click();

  const firstAssistant = page.getByTestId("assistant-message").first();
  await expect(firstAssistant).toContainText(/Littigio AI/i);
  await expect(firstAssistant).toContainText(/Articulo 111|Artículo 111|lesiones/i);
  await expect(firstAssistant).toContainText(/rag:supabase|rag:local/i);

  await page.getByTestId("legal-question-input").fill("¿Y eso cómo se puede resolver en juicio?");
  await page.getByTestId("submit-question").click();

  await expect(page.getByTestId("assistant-message")).toHaveCount(2);
  const secondAssistant = page.getByTestId("assistant-message").nth(1);
  await expect(secondAssistant).toContainText(/juicio|prueba|defensa|litigio|proceso/i);
  await expect(secondAssistant).toContainText(/Articulo 111|Artículo 111|lesiones/i);
});
