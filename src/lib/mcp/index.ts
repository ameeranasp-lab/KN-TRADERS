import { auth, defineMcp } from "@lovable.dev/mcp-js";
import getScrapRatesTool from "./tools/get-scrap-rates";
import createPickupBookingTool from "./tools/create-pickup-booking";
import listPickupBookingsTool from "./tools/list-pickup-bookings";

const projectRef = import.meta.env.VITE_SUPABASE_PROJECT_ID ?? "project-ref-unset";

export default defineMcp({
  name: "kn-traders-mcp",
  title: "KN Traders MCP",
  version: "0.1.0",
  instructions:
    "Tools for KN Traders, a scrap trading business accepting enquiries across India. Use `get_scrap_rates` to look up listed buying rates, `create_pickup_booking` to request a scrap pickup subject to team confirmation of availability and transport charges, and `list_pickup_bookings` to review bookings visible to the signed-in account.",
  auth: auth.oauth.issuer({
    issuer: `https://${projectRef}.supabase.co/auth/v1`,
    acceptedAudiences: "authenticated",
  }),
  tools: [getScrapRatesTool, createPickupBookingTool, listPickupBookingsTool],
});

