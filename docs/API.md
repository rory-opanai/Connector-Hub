# Connector Hub API (v0.1)

Base URL (local): `http://localhost:3001`

## Apps
### List apps
`GET /api/apps?search=&category=`

Example response:
```json
[
  {
    "id": "uuid",
    "name": "Jira (Demo)",
    "slug": "jira-demo",
    "description": "Mock issue tracking...",
    "tagline": "Ship with predictable velocity",
    "category": "Productivity",
    "capabilities": ["reads", "writes"],
    "iconUrl": "https://...",
    "version": "0.1.0",
    "previewManifest": { "layout": "single", "headline": "...", "subheadline": "..." },
    "isDemo": true
  }
]
```

### Get app detail
`GET /api/apps/:slug`

### Registration bundle
`GET /api/apps/:slug/registration`

### Create app
`POST /api/apps`

```json
{
  "name": "New Demo App",
  "slug": "new-demo-app",
  "description": "Demo connector.",
  "tagline": "Short tagline",
  "category": "Business",
  "capabilities": ["reads", "writes"],
  "iconUrl": "https://...",
  "version": "0.1.0",
  "privacyPolicyUrl": "https://...",
  "termsUrl": "https://...",
  "websiteUrl": "https://...",
  "previewManifest": {
    "layout": "single",
    "headline": "Preview headline",
    "subheadline": "Preview subheadline"
  },
  "isDemo": true,
  "internalNotes": "Demo/mock connector"
}
```

### Update app
`PUT /api/apps/:slug`

### Delete app
`DELETE /api/apps/:slug`

## Tool contracts
### List contracts
`GET /api/apps/:slug/contracts`

### Create contract
`POST /api/apps/:slug/contracts`

```json
{
  "kind": "custom",
  "version": "0.1.0",
  "specJson": {
    "entities": [
      {
        "name": "tickets",
        "description": "Issue tickets",
        "fields": [
          { "name": "id", "type": "string" },
          { "name": "title", "type": "string" },
          { "name": "status", "type": "string" }
        ]
      }
    ]
  }
}
```

## Tenants
### List tenants
`GET /api/tenants`

### Create tenant
`POST /api/tenants`

```json
{
  "name": "Acme Corp",
  "purpose": "per_customer"
}
```

## Datasets
### List datasets
`GET /api/apps/:slug/datasets?tenantId=`

### Create dataset
`POST /api/apps/:slug/datasets`

```json
{
  "tenantId": "uuid",
  "name": "Shared Demo Dataset",
  "json": { "entities": { "tickets": [] } },
  "schemaVersion": "0.1.0",
  "summary": "Jira demo dataset",
  "generationMetadata": { "scenario": "Support sprint" }
}
```

### Generate dataset (wizard)
`POST /api/apps/:slug/datasets/generate`

```json
{
  "tenantId": "uuid",
  "scenario": "Quarterly pipeline review",
  "persona": "Acme Corp",
  "scale": "small",
  "constraints": "Avoid PII; include 3 urgent tickets",
  "seed": 42
}
```

### Reset dataset to baseline
`POST /api/apps/:slug/datasets/:datasetId/reset`

### Clone dataset to another tenant
`POST /api/apps/:slug/datasets/:datasetId/clone`

```json
{
  "tenantId": "uuid"
}
```

### Get dataset
`GET /api/apps/:slug/datasets/:datasetId`

### Update dataset
`PATCH /api/apps/:slug/datasets/:datasetId`

### Delete dataset
`DELETE /api/apps/:slug/datasets/:datasetId`

## Mock runtime
`GET /mock/:appSlug/health`
`GET /mock/:appSlug/:resource`
`GET /mock/:appSlug/:resource/:id`
`POST /mock/:appSlug/:resource`
`PATCH /mock/:appSlug/:resource/:id`
`DELETE /mock/:appSlug/:resource/:id`

## MCP
`GET|POST /mcp/:appSlug`
