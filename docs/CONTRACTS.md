# Command contracts

All paths in context selections are literal and relative to the Git root. Read commands never stage, commit, open configuration or change preferences. The installer retains its no-command behavior; unknown commands fail without installing.

New machine-readable reports use `{schemaVersion: 1, ok, diagnostics, data}`. Each diagnostic has a stable `code`, `severity` (`error` or `warning`) and `message`; `path`, `field` and `line` are optional locations. Consumers use codes, not translated text. JSON goes to stdout; human diagnostics go to stderr. No raw configuration values or suspected secrets belong in diagnostics.

The existing context v1 retains its top-level fields. Additive fields are compatible; removing or changing their meaning requires a new schema version. Context exits 0 for success including empty selections, 1 for errors and 2 for unresolved conflicts. Other commands exit 0 for success or warnings and 1 for invalid input, failed checks or operational errors.

Configuration resolution, context collection and semantic generation remain separate. A valid message format does not prove factual accuracy. A complete context does not prove that tests ran. The agent owns semantic grouping and writing; local helpers own deterministic checks.

Compatibility baseline: personal config version 1, legacy 2–4 bullets, both body separators, staged-first selection, literal paths, stdin validation, symlink execution and installation routing. v1.4 changes new-user first use as documented below; legacy saved/CI defaults remain covered.

## v1.3 inventory for the v1.4 baseline

Recorded against version 1.3.0, commit `9576a4193e8304ad96cda7fcc8f41ba462162b20`. This historical inventory is superseded by the implemented v1.4 additions below where noted. Migration tests preserve the supported legacy behavior. Machine-specific planning and validation reports are local development material, outside public source and the installed package.

### CLI and script arguments

| Entry point | Supported interface | Output / effects |
| --- | --- | --- |
| CLI, no command | `-a/--agent`, `-g/--global`, `-y`; configure passthrough `--set`, `--print`, `--defaults`, `--terminal`, `--no-open` | Runs skills installer then configuration; this is the explicit mutating installation path |
| CLI routing | `config`, `check`, `context`, `plan check`, `doctor`; `--help/-h/help`, per-command help | Routes installed helpers; unknown command/options fail before installation |
| Installation selection | `-a value`, `--agent value`, `-a=value`, `--agent=value`; `-g/--global` | Agent preference then project ancestors up to Git root, with global fallback; global flag prioritizes home copies |
| `configure.mjs` personal | `--print`, `--defaults`, repeated `--set key=value`, `--terminal`, `--no-open`, no arguments | Print is read-only; explicit defaults/sets/terminal save; no args starts loopback UI |
| `configure.mjs` project/effective | `--project`, `--init`, `--effective`, `--json`, `--ci`, `--preset`, repeated `--set` | Project writes only when requested; effective mode reads and explains provenance |
| Configure server | Internal `--serve <port>`, token in `GIT_COMMIT_SUGGEST_TOKEN` | Binds 127.0.0.1, validates Host/token, save/cancel API; no token process argument |
| `prepare-context.mjs` | `--source auto\|staged\|unstaged\|all`, `--max-chars`, `--max-file-chars`, `--preset compact\|detailed`, repeated `--set`, `--history`, `-- paths...`, `--help` | Context JSON v1, no writes; setup validated before Git |
| `check-message.mjs` | stdin, positional message or `--file`; `--json`, `--ci`, `--preset`, repeated `--set`, `--help`; `--` stops flag parsing | Human result or report v1; does not serialize/generate a suggestion |
| `check-plan.mjs` | optional leading `check`, `--file`, `--json`, `--ci`, `--help` | Recollects live selection and checks plan; no writes |
| `doctor.mjs` | `--json`, `--help`; CLI supplies `GCS_INSTALLATIONS` | Reports selected/alternative copies and effective configuration; no repair |
| `evals/evaluate.mjs` | `<run.json>` | Report for all 24 original cases; missing argument is an error |
| `evals/compare.mjs` | `<baseline.json> <candidate.json>` | Counts and regression IDs; does not generate model responses |
| `scripts/validate-skill.mjs` | Optional skill directory, defaults to `skills/git-commit-suggest` | `{ok,errors}`; validates metadata and local references |
| `scripts/validate-release.mjs` | No arguments; run through npm from source root | Temporary pack/install/pilots and JSON result; requires npm CLI path |
| `scripts/generate-config-docs.mjs` | No arguments | Explicitly regenerates `docs/CONFIG.md` from option metadata and introductory template |
| CI range example | `--checker <trusted-script> --from <base> --to <head>` | Per-commit checks, max 200 non-merge commits; merges explicitly skipped |

Paths following `--` in context remain literal Git-root-relative selections, including names resembling CLI flags. History is opt-in and provides aggregate type/scope hints only. `--max-chars` defaults to 24000 (1000–200000); per-file defaults to min(8000, total), must be positive and at most total. Git stdout has a 16 MiB cap; narrowing paths is the recovery path.

Help bypasses installation/configuration. The top-level CLI normally selects an installed copy rather than the source checkout. Explicit `check/plan --ci` without agent/global selection uses bundled helpers. `--json` reports are already public and must not be repurposed as a generated message.

### Configuration

| Property | v1.3 default | Valid values |
| --- | --- | --- |
| `configVersion` | 1 | Project version validates 1; personal option normalization does not currently enforce a version discriminator |
| `language` | `en` | `en`, `pt-BR`, `es`, `fr`, `it`, `de` |
| `maxSubjectLength` | 72 | Integer 40–100, measured as Unicode code points in messages |
| `detailCount.min` / `.max` | 2 / 4 | Integers 0–10, min ≤ max |
| `bodySeparator` | `blank` | `blank`, `dash` |
| `scope.allow` / `.autoDetect` | true / true | Boolean |
| `imperativeMood` | true | Boolean; agent writing instruction, not a structural checker guarantee |
| `setupCompleted` | absent/false until saved | `readSavedConfig` requires exactly true in v1.3 |

`getDefaultConfig` supplies missing option fields; normalizing invalid min/max falls back to 2–4. Saved valid options are preserved. `readSavedConfig` rejects absent, incomplete, unreadable or invalid configuration; `configure.loadConfig` normalizes with warnings and does not write until an explicit save path is used. These are distinct existing behaviors.

Presentation precedence: defaults → personal → root `.git-commit-suggest.json` → request preset → request overrides. Compact sets 0–0 bullets; detailed sets 2–4. Neither persists. `--ci` deliberately ignores personal setup/preferences and uses project/default values. The resolved `mode` field is `interactive` or `ci`, not a presentation mode.

Project-only fields: `policy.allowedTypes`, `policy.allowedScopes`, `policy.maxSubjectLength`, ordered `scopeMappings:[{pattern,scope}]`. Unknown project properties, unsupported project versions, malformed policy/mappings and invalid preferences fail. Mappings accept relative POSIX `*`, `**`, `?`, first match wins; overlaps warn; all selected paths must map to the same scope for a suggestion. Mandatory policy and supported convention rules cannot be disabled with request preferences.

Convention discovery: `.commitlintrc.json`, `commitlint.config.json`, `package.json#commitlint`. Supported inline rules: `type-enum`, `scope-enum`, `header-max-length` with `always`, `scope-empty` with `always/never`; levels 0/1/2 preserve disabled/warning/error. Executable configs, YAML, extensions and custom parsers are not executed/guessed. Skipped fields are reported. History defaults to 20 subjects; exported helper allows 1–50 and emits aggregate hints only.

### JSON structures

| Structure | Public fields |
| --- | --- |
| Context v1 | `schemaVersion,repository,source,paths,counts,empty,blocked,conflicts,changes,truncated` |
| Context additive metadata | `budget:{maxChars,maxFileChars,includedChars}`, `coverage:{selected,complete,partial,omitted}`, `snapshotId`, `config`, `configOrigins`, `conventions`, `diagnostics`, `suggestedScope` |
| Change entry | `source,status,path,previousPath?`, `id`, `units`; readable `patch` or `content`; `omitted?`, `truncated`, `role`, `contentInfo`, `readMore?`, textual `textPattern?` |
| Unit | `id,kind`; hunk units also have header and old/new start/count; IDs include source/content fingerprint |
| Effective config | `schemaVersion,root,config,origins,policy,scopeMappings,conventions,diagnostics,mode` |
| Validation report | `schemaVersion:1,ok,diagnostics:[{code,severity,message,...location}],data` |
| Message-check data | `subjectLength,configOrigins,mode` |
| Plan input | `schemaVersion:1,snapshotId,selection:{source,paths},groups,excluded` |
| Plan group | `id,objective,rationale,message,units,dependsOn?`; exclusions `{unit,reason}` |
| Plan report data | `snapshotId,coverage:{selectedUnits,assigned,excluded,unassigned,partial},groups` |
| Evaluation input | `metadata,responses:[{id,action,messages,note?,groups?}]`; actions `suggest,empty,blocked,needs-context` |
| Evaluation result | `schemaVersion,metadata,counts,unknownResponses,complete,ok,results:[{id,status,failures}]` |
| Comparison result | `schemaVersion,ok,baseline,candidate,regressions,scope` |

Blocked contexts omit budget/coverage/snapshot fields because collection returns early. Successful empty selections still receive those fields with zero coverage. Consumers must not assume metadata-only paths were read. `all` preserves staged and unstaged entries separately. Conflict output contains no patches. Sensitive/generated paths are inventory-only; unread units must be explicitly excluded from a valid plan. Snapshots must be recollected/reviewed after changes, never replaced just to pass validation. Store plans outside the selection.

The checker supports footer trailers after a blank line, separate from counted bullets. It accepts breaking syntax but cannot establish whether a change actually breaks clients. Language, imperative mood, grouping and factual fidelity remain agent responsibilities.

### Exported helper APIs

The following named exports are used by tests or other modules. Preserve signatures/return meanings unless a migration is explicitly documented.

| Module | Named exports |
| --- | --- |
| `bin/resolve-skill.mjs` | `findConfigureScript({agent,global,cwd,home,exists,projectRoot})` |
| `options.mjs` | `options`, `getValue(object,key)`, `setValue(object,key,value)`, `getDefaultConfig()`, `validateConfig(input)` |
| `saved-config.mjs` | `readSavedConfig(directory?)` |
| `configure.mjs` | `skillDir`, `configFile`, `loadConfig(warn?,directory?)`, `saveConfig(input,warn?,directory?)`, `applySets(config,assignments)`, `createServer({port,token,directory}?)` |
| `prepare-context.mjs` | `collectContext({cwd,source,paths,maxChars,maxFileChars}?)` (collection only; CLI adds effective preferences) |
| `check-message.mjs` | `lintMessage(message,config?)` → `{valid,diagnostics}`; `validateMessage(message,config?)` → `{valid,errors}` |
| `doctor.mjs` | `inspectInstallation(scripts)`, `diagnose({cwd,scripts}?)` |
| `lib/effective-config.mjs` | `projectFileName`, `presets`, `globRegex`, `validateProject`, `readProject`, `parseAssignments`, `resolveConfig`, `suggestScope`, `writeProject` |
| `lib/git.mjs` | `git(cwd,args,{optional}?)`, `gitRoot(cwd)` |
| `lib/context-content.mjs` | `roleOf(file)`, `allocateContent(entries,total,perFile)`, `previewPatch(patch,limit)`, `textPattern(patch)` |
| `lib/snapshot.mjs` | `digest(value)`, `identifyChange(root,change,detail)`, `snapshotId(root,changes)` |
| `lib/commit-plan.mjs` | `validatePlan(plan,context,config)` |
| `lib/diagnostics.mjs` | `schemaVersion`, `diagnostic(code,message,location?)`, `report(data,diagnostics?)`, `emitReport(result,json?)` |
| Evaluation | `cases`, `expectations`, `evaluateRun(run)`, `compareRuns(baseline,candidate)` |
| Validators / integration | `validateSkill(directory)`, `checkCommits({cwd,checker,from,to}?)` |

Context exits 0/1/2 as above; configure/check/plan/doctor/evaluation/validators/CI range exit 0 for success (including warnings) or 1 on failure. Existing diagnostic families include `MESSAGE_*`, `CONVENTION_*`, `PLAN_*`, `INSTALLATION_*`, `CONFIG_*`, `CLI_*`, `SCOPE_MAPPING_OVERLAP`, `RUNTIME_UNSUPPORTED` and `REPOSITORY_MISSING`. Some legacy context/config errors remain human stderr rather than a report envelope. Preserve that distinction until an approved contract change.

### Distribution and evidence boundaries

Package and five plugin/marketplace manifests currently agree on 1.3.0. npm includes scripts, references, tests, evals, docs and examples; ignored personal `config.json` is excluded. The test for versions currently only accepts stable numeric versions. The skill frontmatter validator currently expects a quoted single-line JSON description.

`validate:release` packs/installs in a temporary directory and runs three synthetic pilots; it performs fixture Git writes there, never stages/commits this checkout. Unit tests similarly create isolated temporary repositories. These operations are test fixtures, not the skill automatically committing a user's work.

`eval:check`/`eval:compare` replay archived model output. They do not perform generation or a new independent semantic review, verify metadata equivalence, or measure human acceptance. A 24/24 replay is not an 80-case real-world benchmark. The original negative candidate (22/24) must remain visible. CI matrix configuration and historic evidence are separate from currently executed platform validation.

## v1.4 implemented additions and migration

This section supersedes first-use/version details in the historical v1.3 inventory above. Absent personal preferences are valid and resolve new-user 0–4 defaults in memory. Existing valid v1 objects use historical missing-field defaults; explicit CI retains 2–4. `inspectSavedConfig(directory?)` adds `{state: absent|saved|incomplete, config}`; `readSavedConfig` still returns the resolved config object. Invalid files/schema/values remain errors and are never overwritten on read. `getDefaultConfig({legacy})` and `validateConfig(input,{legacy})` accept an optional legacy profile. Configurator saves reject malformed objects/containers and unsupported config versions.

Context/check accept `--mode compact|standard|detailed`; it reuses presets without changing execution `mode: interactive|ci`. Effective config gains `personalState` and `presentationMode`. Mode and preset flags are mutually exclusive. No request presentation setting persists or bypasses mandatory policy.

`check --json` keeps the validation envelope. `--format text` emits normalized validated text; `--format json` adds `data.message:{schemaVersion:1,subject:{type,scope,breaking,description},details,footers,bodySeparator,message}` only on successful validation. Footer strings/continuations are preserved. Recognizable credential markers block explicit serialization with a generic diagnostic; this is not complete secret detection. The checker never establishes general factual fidelity.

`lib/message.mjs` owns the existing structural checks; check-message.mjs reexports lintMessage/validateMessage unchanged. `lib/output-format.mjs` exports presentationPreset(mode,preset) and serializeMessage(message,config?,format?). Text remains the default message presentation. JSON context/report schemas remain v1.

The behavior checkpoint was prepared as 1.4.0-rc.1; repository polish subsequently reset package/manifests to the requested 1.0.0 without changing these runtime contracts (see CHANGELOG.md). Prerelease tests accept alpha/beta/rc numeric identifiers. Package validation includes runtime helpers, agent metadata, localized onboarding and security; it rejects internal/development artifacts. Corpus, evaluators, tests and media remain source-only. New benchmark runners separately enforce input fingerprints, response coverage and identified reviews. Unknown model/settings block controlled comparability. Metrics represent absent human decisions as unmeasured, not accepted. See [distribution](DISTRIBUTION.md).
