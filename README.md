<p align="center"><img src="pictures/crutek-logo.png" alt="CruTek" width="120"></p>

# Tape by CruTek

A free mod (a kind of plugin) for Claude Code. It adds a slim strip above the prompt that shows how full your context window is, how much of your 5-hour and weekly usage limits you have used, and whether your next message will be cheap or costly.

Website: [crutek.app/tape](https://crutek.app/tape/)

![Three strips, one above another: green at 38%, yellow at 62% and red at 85%](pictures/strip.png)

- **It fits a narrow window.** The strip folds onto more rows instead of running off the edge.
- **It answers on a tablet.** Type `/tape` for a short answer, or `/tape more` for everything.
- **You set the colors.** Choose the chat sizes where it turns yellow and red.

## Install

**Easiest:** send this link to your Claude and say "install this":

```
https://github.com/CruTek-app/tape
```

**Or** paste this one line in a terminal, then start a new Claude Code chat:

```
claude plugin install tape --marketplace CruTek-app/tape
```

Tried with Claude Code 2.1.346. If you already use another mod that draws above the prompt, turn it off first so the two don't stack up. [Other ways to install](#other-ways-to-install) are further down.

## What the strip says

| Part | What it means |
| --- | --- |
| **Chat** | How full the chat is, and its size. `152k` means 152,000 tokens, the small pieces of text Claude counts in. |
| **5-hour** and **7-day** (`5h`, `7d`) | How much of each usage limit you have **used**. A longer bar means closer to the limit. The 7-day one is your weekly limit. |
| **warm 53 min** | Claude still has your chat ready, for 53 more minutes. The next message costs less. |
| **cold** | That time has run out. The next message costs more, because the whole chat is read in again. |
| **No reading yet** | There is no number to show. Send a message and it fills in after the reply. |

The color comes from the size of the chat:

- **Green:** under 200,000 tokens. Plenty of room.
- **Yellow:** 200,000 to 300,000. Filling up.
- **Red:** over 300,000. Time to compact (type `/compact`, and Claude shortens the chat to a summary).

## Use it

Press **Show** on the strip, or type `/tape`, to open it. Do it again to fold it.

![The strip opened, with reset times, room left and the cost of the next message](pictures/opened.png)

Opened, it tells you when each limit resets, how much room is left, how long the chat has been idle, and about what the next message costs on each model. The costs are estimates at list price, not a bill. Your new words and the reply cost extra.

In a narrow window, everything is still there:

![The strip in a narrow window, folded onto more rows](pictures/narrow.png)

In a terminal, it is the same facts in text:

![The strip in a terminal, wide and narrow](pictures/terminal.png)

### From a tablet or phone

The colored strip does not show there. With Remote Control, open a chat that is running on your computer and type `/tape`. You get a short answer:

```
🟢 Chat 38%, room left
🟢 5-hour 18%, 2h 14m
🟢 Week 41%, 3d 9h
🔥 Warm 53 min
```

The time after 5-hour and Week is how long until that limit resets. `/tape more` gives every fact.

## Other ways to install

In a **terminal**, start Claude Code and type:

```
/plugin install tape --marketplace CruTek-app/tape
```

1. Type `y` when it asks `Add marketplace?`
2. Press Enter to install it for yourself in every project.
3. A screen shows the three color marks. Keep them or change them.

In the **desktop app**, click **+** next to the prompt box, then **Plugins**, then **Add marketplace**. Enter `CruTek-app/tape`, then choose **Add plugin**.

## Change the marks

In a terminal, type `/config` in Claude Code and find Tape's three settings:

| Setting | Starts at | What it does |
| --- | --- | --- |
| Chat bar is full at | 400,000 | The chat size that reads 100% |
| Red above | 300,000 | Time to compact |
| Yellow from | 200,000 | The chat is filling up |

If your model holds less than the full mark, Tape uses the model's own size, and moves yellow and red down too when red would no longer fit.

## Update

In a terminal, outside Claude Code:

```
claude plugin marketplace update crutek
claude plugin update tape@crutek
```

Then restart Claude Code.

## Remove

```
claude plugin uninstall tape@crutek
claude plugin marketplace remove crutek
```

## What it was tested on

- **Mac:** it has been run on one.
- **iPad:** the `/tape` text answer works through Remote Control. The colored strip does not show there.
- **Windows:** its tests pass and it installs on GitHub's Windows test computer. Nobody has used it on a Windows PC, so how it looks there is unknown.
- **Linux:** it has never been run there. It may work, but nobody has tried it.

## What it reads, and what it sends

Tape reads the numbers Claude Code already keeps about the current chat: its size, your two limits, the cache, the model, and when the chat last answered. It does not read your messages or your files.

It sends nothing anywhere. It opens no connection, asks no model, and writes no files.

## If you want to look inside

The prices are in one table, `hooks/prices.ts`, with the page they came from and the date they were read. The face is in `hooks/face.ts`. To check your own copy, run `claude plugin validate .` and `claude plugin test .` in its folder.

## License

[MIT](LICENSE). You can use it, change it and share it. Keep the license with it.

Tape is independent. It is not made by Anthropic, the company that makes Claude Code.

Thanks to Ribbon by Jay E (https://github.com/robonuggets/ribbon), which showed us how handy a strip above the prompt can be.
