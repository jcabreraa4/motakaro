# Packages > Records

Shared tools for the agents to work with the records of the app.

- `workspace.ts`: What a section is, such as meetings or tasks. Each agent has its own sections in `agent/lib/records`.
- `tools`: Same tools for every section, so a new section never needs a new tool. `web-fetch.ts` opens public pages, and the ones that block it with Firecrawl.
- `utils`: Dates in the time zone of the user and fields of the inputs.
