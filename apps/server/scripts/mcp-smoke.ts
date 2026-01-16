import 'dotenv/config';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { CallToolResultSchema, ListToolsResultSchema } from '@modelcontextprotocol/sdk/types.js';

const appSlug = process.argv[2] ?? 'jira-demo';
const base = process.env.MCP_BASE_URL ?? 'http://localhost:3001/mcp';
const url = new URL(`${base.replace(/\/$/, '')}/${appSlug}`);

async function main() {
  const client = new Client({ name: 'connector-hub-smoke', version: '0.1.0' }, { capabilities: {} });
  const transport = new StreamableHTTPClientTransport(url);

  await client.connect(transport);

  const toolsResult = await client.request({ method: 'tools/list', params: {} }, ListToolsResultSchema);
  console.log('Tools:', toolsResult.tools.map((tool) => tool.name));

  const toolNames = toolsResult.tools.map((tool) => tool.name).slice(0, 2);
  for (const toolName of toolNames) {
    console.log(`Calling ${toolName}...`);
    const result = await client.request(
      { method: 'tools/call', params: { name: toolName, arguments: {} } },
      CallToolResultSchema
    );
    console.log(JSON.stringify(result, null, 2));
  }

  await transport.close();
}

main().catch((error) => {
  console.error('MCP smoke test failed', error);
  process.exit(1);
});
