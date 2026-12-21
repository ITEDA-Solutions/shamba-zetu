# Shamba Zetu record format

Open, versioned JSON Schemas for every record the app keeps. Anyone may read or write these records; the format is part of the project under AGPL-3.0, and the schemas themselves may be reused freely.

## Files

| Schema | Record |
| --- | --- |
| `common.schema.json` | Sync fields on every record (id, timestamps, soft delete, device, version) |
| `milk.schema.json` | Milk production per milking session |
| `feed.schema.json` | Feed bought or used |
| `animal.schema.json` | Animal events: birth, death, sale, purchase, illness, vaccination |
| `expense.schema.json` | Farm expenses |

## Backup file

A full backup is one JSON file: `{ "format": "shamba-zetu", "schemaVersion": 1, "exportedAt": "...", "records": [ ... ] }`.

## CSV columns

CSV exports keep the column names of the original Google Sheet tabs, then the sync fields:

| Log | Farmer columns | Then |
| --- | --- | --- |
| MilkLog | Date, Session, Liters, Notes | id, createdAt, updatedAt, deleted, deviceId, schemaVersion |
| FeedLog | Date, Feed Type, Quantity, Cost, Notes | same |
| AnimalLog | Date, Animal ID or Name, Event Type, Details, Cost or Revenue | same |
| ExpenseLog | Date, Category, Description, Amount | same |

Quantities are in kg and money in KES in version 1. Pilot farmers can download each tab of their old Sheet as CSV and import it; rows without ids get a stable id from their content, so importing twice changes nothing.

## Merging

Two copies of a record with the same `id` merge by keeping the one with the newest `updatedAt`. Deletes are kept as `deleted: true` so they merge too.

## Related standards

The ICAR Animal Data Exchange schemas (Apache 2.0) cover dairy data more widely. Mapping these records to ICAR resources is on the roadmap.
