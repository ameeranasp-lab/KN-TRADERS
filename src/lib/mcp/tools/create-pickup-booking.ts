import { defineTool } from "@lovable.dev/mcp-js";
import { env } from "../rates";
export { env };

/** Customer writes use the same verified atomic intake as the public website. */
export default defineTool({
  name: "create_pickup_booking",
  title: "Open a scrap pickup request",
  description:
    "Open the KN TRADERS website to submit a pickup request without an account. This tool saves no request and collects no contact details. The website verifies and saves the request, then issues its tracking receipt. Collection, charges and timing require team confirmation.",
  inputSchema: {},
  annotations: {
    readOnlyHint: true,
    idempotentHint: true,
    destructiveHint: false,
    openWorldHint: false,
  },
  handler: async () => ({
    content: [
      {
        type: "text",
        text: "Complete your pickup request at https://kntraders.com/enquiry?service=PICKUP. The website issues one reference and a private tracking receipt after saving. No request has been saved by this tool.",
      },
    ],
    structuredContent: {
      stored: false,
      url: "https://kntraders.com/enquiry?service=PICKUP",
    },
  }),
});
