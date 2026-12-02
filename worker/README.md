# Parley's AI coach (friends only)

A Cloudflare Worker that grades a reply said in your own words. The app's **Live** level and the **Ask the coach** button in Fix the line use it. Only people with a friend code can use it, each code has a daily limit, and there is a daily limit for everyone together, so the bill stays small.

Each grade is one call to Claude (`claude-opus-5-5` by default, at low effort, so short). The written options and their notes for that moment go with it, so Claude grades against the lesson's own answer key.

If Claude declines to grade a line, the API retries on a fallback model by itself (`fallbacks: "default"`). Remove `fallbacks` and `betas` in `src/index.js` to turn that off.

## Set it up

You need a Cloudflare account and an Anthropic API key.

```bash
cd worker && npm install
```

Log in to Cloudflare:

```bash
npx wrangler login
```

Make the store that counts each friend's grades per day, then paste the `id` it prints into `wrangler.toml`:

```bash
npx wrangler kv namespace create USAGE
```

Add your Anthropic key (it is stored by Cloudflare, never in the repo):

```bash
npx wrangler secret put ANTHROPIC_API_KEY
```

Add the friend codes as `name=code` pairs, comma separated, for example `sam=7f3k9q2m4x,jo=x81bt4ra9w`. Codes need at least six characters; random ones are best:

```bash
npx wrangler secret put FRIEND_CODES
```

Make a code:

```bash
openssl rand -hex 5
```

Deploy:

```bash
npx wrangler deploy
```

It prints the Worker's address, like `https://parley-coach.<you>.workers.dev`.

## Point the app at it

Build the site with the Worker's address. Without it, the coach does not show anywhere in the app.

```bash
VITE_COACH_URL=https://parley-coach.<you>.workers.dev npm run build
```

Then each friend opens **Settings → AI coach**, pastes their code, and taps **Check and save**.

## Limits and cost

Change these in `wrangler.toml`, then deploy again:

- `DAILY_LIMIT`: grades per friend per day (40).
- `GLOBAL_DAILY_LIMIT`: grades for everyone together per day (200). This caps the most a day can cost.
- `ALLOWED_ORIGINS`: the sites the app runs on. The browser refuses the coach anywhere else.
- `MODEL`: the Claude model. `claude-haiku-5-5` costs far less per grade than the default; whether it grades near misses well enough is worth trying on a few lessons first.

To stop someone, remove their pair from `FRIEND_CODES` with `npx wrangler secret put FRIEND_CODES`. To set a spend limit on the key itself, use the Anthropic Console.

## Test

```bash
npm test
```

The tests run the Worker with a fake grader, so they make no calls to Claude and cost nothing.
