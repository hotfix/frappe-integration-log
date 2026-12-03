# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses
[Semantic Versioning](https://semver.org/).

## [Unreleased]

## [0.2.0] - 2026-12-03

### Changed

- List: the indicator now shows the state (Open / Acknowledged / Resolved), coloured by severity for open entries; the redundant state column is gone.
- One German wording: "Erledigt" (marked by a person) and "Geklärt" (source fixed itself), explained on the state field and in a form hint; buttons are "Als erledigt markieren" and "Vorgang erneut ausführen" (with confirmation).
- Entry form is grouped into sections (what happened, origin, handling, collapsed technical details).
- Entries have a new read-only "Summary" (first line of the message), shown in the list and as a banner at the top of the form; a patch fills it for existing entries.
- "Resolved" uses the core German word "Geklärt" everywhere; "Acknowledged" stays "Erledigt".
- Entry titles are shortened at a word boundary instead of mid-word.
- Sidebar: short labels (Entries, By Source, Settings), settings no longer in a collapsed section.
- Settings: sources table cannot gain or lose rows by hand, shows the app default, "Minimum severity" is explained; clearer descriptions for retention, Error Log and backfill.

### Added

- Workspace intro text, hint when no entries are selected for a bulk action, warning for a retention below 7 days, reasons in the retry error messages.

## [0.1.1] - 2026-12-02

### Changed

- New app logo (apps screen and README).

## [0.1.0] - 2026-11-26

First release.

### Added

- Source registry: apps register their log DocType through the `integration_logs` hook in `hooks.py`.
  Entries are validated, invalid ones (including Integration Log's own DocTypes) are skipped and
  reported in the Error Log.
- Mirroring of registered log DocTypes into `Integration Log Entry` on every change of the source row
  (`on_change`: insert, save, submit, cancel and `db_set`), inside the source transaction. Mirror
  failures are rolled back to a savepoint and reported without failing the source save; only a lost
  transaction (deadlock, failed savepoint rollback) re-raises the original exception. A registry
  lookup error never reaches the document save. Severity via `severity_map` or `severity_method`,
  `mirror_levels`, `context_fields`, `link_fields` and `title_field`.
- Grouping with `group_fields`: a successful run resolves older open entries of the same group.
  Acknowledged entries stay acknowledged. An automatically resolved entry only reopens when its own
  source row actually changes, not when an unchanged row is re-applied (backfill, `sync`).
- `integration_log.mirror.sync(doctype, name)` for writers that use `frappe.db.set_value`.
- Optional built-in "System" source for the Error Log (setting `Include Error Log`). Integration Log
  Settings can only be changed by `System Manager`.
- Actions on entries: acknowledge (with note), reopen and retry, as POST-only API methods plus form and
  list buttons. Retry calls the source's `retry_method`; `can_retry_method` controls availability.
- Backfill of existing source rows (queued after install, "Backfill now" in the settings, System
  Manager only).
- Daily cleanup: retention for acknowledged and resolved entries (default 90 days), removal of
  mirrors whose source row no longer exists and of all mirrors of a source DocType that no longer
  exists.
- Role `Integration Log Manager`.
- Workspace "Integration Log" with number cards "Open Errors" and "Open Warnings", the chart
  "Open by Source" and the report "Integration Log by Source", plus a standard `Sidebar` for the v16
  desk navigation.
- Per-source settings: table *Sources* in Integration Log Settings with *Enabled* and *Minimum
  Severity* per registered source. A disabled source is not mirrored (existing entries stay as they
  are, backfill skips it); a minimum severity replaces the hook's `mirror_levels`. Rows are added
  when the settings form is opened; sources without a row keep the hook values.
- Hook key `area_field`: field of the source row copied to the new entry field *Area* (list view,
  standard filter, "Integration Log by Source" report). Cut at 140 characters; empty values are
  stored as none.
- Mirrored `info` rows create or update their entry as `Resolved` (automatically), never `Open`;
  an acknowledged entry stays acknowledged. Like non-mirrored rows, they resolve earlier open entries
  of their group. If the row later turns `warning` or `error`, the entry reopens.
- `integration_log.api.start_backfill` returns `{"enqueued": [...], "already_queued": [...]}`; both
  empty means no enabled source to backfill.
- German translation.

[Unreleased]: https://github.com/hotfix/frappe-integration-log/compare/v0.2.0...HEAD
[0.2.0]: https://github.com/hotfix/frappe-integration-log/compare/v0.1.1...v0.2.0
[0.1.1]: https://github.com/hotfix/frappe-integration-log/compare/v0.1.0...v0.1.1
[0.1.0]: https://github.com/hotfix/frappe-integration-log/releases/tag/v0.1.0
