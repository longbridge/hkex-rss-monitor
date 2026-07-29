# HKEX RSS Monitor

A RSS monitor for HKEX news.

## Development

Install [Bun](https://bun.sh) first.

```bash
$ curl -fsSL https://bun.sh/install | bash
```

Install dependencies:

```bash
$ bun install
```

Run script:

```bash
$ bun run start
```

Without `CI` set, new items are printed to stdout instead of being sent to Slack.
Set `SLACK_WEBHOOK_URL` and `CI=1` to actually send notifications.

Run tests and typecheck:

```bash
$ bun test
$ bun run typecheck
```

## License

Copyright Longbridge Inc.
