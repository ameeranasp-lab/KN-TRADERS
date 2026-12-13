import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createPriceChatHandler } from "../../supabase/functions/ai-price-chat/handler";
import { gradeRateColumns, legacyRateColumns } from "@/lib/rateSchema";

const now = Date.parse("2026-12-08T12:00:00Z");
const copper = {
  id: "copper",
  material: "Copper",
  category: "Metal",
  rate: 200.5,
  unit: "kg",
  description: "Wire",
  updated_at: "2026-12-08T10:00:00Z",
};
const readRates = vi.fn();
const gateway = vi.fn<typeof fetch>();
const chat = (grades = false) => createPriceChatHandler({
  apiKey: "mock-only",
  gradePublicationsEnabled: grades,
  readRates,
  fetch: gateway,
});
const ask = (content = "How much for 10 kg copper?") => new Request("https://example.test/chat", {
  method: "POST",
  body: JSON.stringify({ messages: [{ role: "user", content }] }),
});
const modelReply = (content: object) => Response.json({
  choices: [{ message: { content: JSON.stringify(content) } }],
});
async function replyText(response: Response) {
  expect(response.status).toBe(200);
  expect(response.headers.get("Content-Type")).toBe("text/event-stream");
  const [firstEvent] = (await response.text()).split("\n");
  return JSON.parse(firstEvent.slice(6)).choices[0].delta.content as string;
}

beforeEach(() => {
  vi.resetAllMocks();
  vi.spyOn(Date, "now").mockReturnValue(now);
  readRates.mockResolvedValue({ data: [copper], error: null });
  gateway.mockImplementation(async () => modelReply({ matches: [0] }));
});
afterEach(() => vi.restoreAllMocks());

describe("assistant published-rate policy", () => {
  it("matches materials with AI and formats approved rates and arithmetic in code", async () => {
    gateway.mockResolvedValue(modelReply({ matches: [0, 0, 5, -1, "0"], rate: 9999, advice: "Ask for a quote." }));
    const answer = await replyText(await chat()(ask()));
    expect(readRates).toHaveBeenCalledWith(legacyRateColumns);
    const modelInput = JSON.parse(String(gateway.mock.calls[0][1]?.body)).messages;
    expect(JSON.parse(modelInput[1].content).catalogue).toEqual([{ id: 0, material: "Copper", unit: "kg" }]);
    expect(modelInput[0].content).toContain("Do not guess weight");
    expect(answer).toContain("**Copper** — ₹200.50/kg");
    expect(answer).toContain("₹2,005.00 for 10 kg");
    expect(answer).toContain("[Request a pickup](/booking)");
    expect(answer).not.toMatch(/9999|ask for a quote/i);
  });

  it("excludes expired, undated, and conflicting rows from the canonical catalogue", async () => {
    readRates.mockResolvedValue({ data: [
      { ...copper, grade: "Bare bright", valid_until: "2026-12-08T19:00:00Z" },
      { ...copper, id: "insulated", grade: "Insulated", valid_until: "2026-12-08T11:00:00Z" },
      { ...copper, id: "steel", material: "Steel", updated_at: null },
      { ...copper, id: "iron", material: "Iron" },
      { ...copper, id: "iron-conflict", material: "Iron", rate: 201 },
    ], error: null });
    const answer = await replyText(await chat(true)(ask("Copper bare bright rate?")));
    expect(readRates).toHaveBeenCalledWith(gradeRateColumns);
    const modelInput = JSON.parse(String(gateway.mock.calls[0][1]?.body)).messages;
    expect(JSON.parse(modelInput[1].content).catalogue).toEqual([
      { id: 0, material: "Copper", grade: "Bare bright", unit: "kg" },
    ]);
    expect(answer).toContain("Copper · Bare bright");
    expect(answer).not.toMatch(/insulated|steel|iron/i);
  });

  it("skips the model when the rate feed is empty or unreadable", async () => {
    readRates.mockResolvedValueOnce({ data: [{ ...copper, updated_at: "2026-12-06T10:00:00Z" }], error: null });
    const answer = await replyText(await chat()(ask()));
    expect(answer).toContain("Current indicative buying rates are unavailable.");
    expect(answer).not.toContain("₹");

    readRates.mockResolvedValueOnce({ data: null, error: "private failure" });
    expect((await chat()(ask())).status).toBe(503);
    expect(gateway).not.toHaveBeenCalled();
  });

  it("rechecks expiry after the model runs and only estimates an explicit matching quantity", async () => {
    const ambiguous = await replyText(await chat()(ask("10 kg aluminium and some copper.")));
    expect(ambiguous).toContain("₹200.50/kg");
    expect(ambiguous).not.toContain("Indicative estimate");

    gateway.mockImplementation(async () => {
      vi.mocked(Date.now).mockReturnValue(now + 24 * 60 * 60 * 1000);
      return modelReply({ matches: [0] });
    });
    const expired = await replyText(await chat()(ask()));
    expect(expired).not.toContain("₹");
  });
});

it.each([['hi','सांकेतिक अनुमान'],['ml','ഏകദേശ കണക്ക്']])('honours the selected %s language even when material names are English',async(language,label)=>{
 const response=await chat()(new Request('https://example.test/chat',{method:'POST',body:JSON.stringify({language,messages:[{role:'user',content:'10 kg copper'}]})}));const answer=await replyText(response);expect(answer).toContain(label);expect(answer).toContain('₹2,005.00');
});
it('rejects unsupported language values before database or model work',async()=>{
 expect((await chat()(new Request('https://example.test/chat',{method:'POST',body:JSON.stringify({language:'unknown',messages:[{role:'user',content:'copper'}]})}))).status).toBe(400);expect(readRates).not.toHaveBeenCalled();expect(gateway).not.toHaveBeenCalled();
});
