# Telegram Notifications For Netlify Forms

This project sends new Netlify Forms subscriptions to Telegram.

## Environment Variables

Add these variables in Netlify:

```env
TELEGRAM_BOT_TOKEN=123456789:telegram_bot_token
TELEGRAM_CHAT_ID=123456789
```

Do not commit real values to GitHub.

## Get TELEGRAM_BOT_TOKEN

1. Open Telegram.
2. Start a chat with `@BotFather`.
3. Create a bot with `/newbot` or use an existing bot.
4. Copy the bot token.
5. Add it to Netlify as `TELEGRAM_BOT_TOKEN`.

## Get TELEGRAM_CHAT_ID

For a private chat:

1. Send any message to your bot in Telegram.
2. Open:

```text
https://api.telegram.org/bot<TELEGRAM_BOT_TOKEN>/getUpdates
```

3. Find `message.chat.id`.
4. Add that value to Netlify as `TELEGRAM_CHAT_ID`.

For a group:

1. Add the bot to the group.
2. Send a message in the group.
3. Open `getUpdates`.
4. Use the group `chat.id`. Group ids are usually negative numbers.

## Netlify Function

The source function is:

```text
netlify/functions/form-submission.js
```

Production endpoint:

```text
https://ai-business-hub-belarus.netlify.app/.netlify/functions/form-submission
```

There is also an event-triggered function:

```text
netlify/functions/submission-created.js
```

It uses the same handler and is intended for Netlify form submission events.

## Connect Netlify Forms

Use one of these options.

### Option A: Form Notification Webhook

1. Open Netlify project dashboard.
2. Go to `Project configuration` -> `Notifications` -> `Emails and webhooks` -> `Form submission notifications`.
3. Add an outgoing webhook for verified form submissions.
4. Use this URL:

```text
https://ai-business-hub-belarus.netlify.app/.netlify/functions/form-submission
```

5. Select the `subscribe` form if Netlify asks which form to use.

### Option B: Netlify Event Function

Deploy the project with:

```text
netlify/functions/submission-created.js
```

Netlify can invoke this function on form submission events. The handler ignores other forms and only sends Telegram messages for the `subscribe` form.

## Message Format

Telegram receives:

```text
Новая подписка

Email: user@example.com
Источник: home-bottom
Время: дата и время
```

## Local Test

After deploying and setting environment variables, test the endpoint:

```powershell
$body = @{
  payload = @{
    form_name = "subscribe"
    data = @{
      email = "test@example.com"
      source = "manual-test"
    }
    created_at = (Get-Date).ToUniversalTime().ToString("o")
  }
} | ConvertTo-Json -Depth 5

Invoke-RestMethod `
  -Uri "https://ai-business-hub-belarus.netlify.app/.netlify/functions/form-submission" `
  -Method Post `
  -ContentType "application/json" `
  -Body $body
```

Expected response:

```json
{"ok":true}
```

If the response is `Telegram notification failed`, check `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`, and the Netlify function logs.
