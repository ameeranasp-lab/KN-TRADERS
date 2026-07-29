DELETE FROM public.bookings WHERE name IN ('MCP E2E Test', 'MCP E2E probe') AND phone = '9497871067';
DELETE FROM auth.users WHERE email = 'mcp-e2e-test@example.com';