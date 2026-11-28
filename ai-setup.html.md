# My AI setup

My current AI setup is an [OpenClaw](https://github.com/openclaw/openclaw) agent that runs on a Mac mini at home. I talk to it over Telegram, either by typing or by sending voice notes, and it keeps track of my memory, to-dos and projects in plain Markdown files.

## The models

I am currently using the following models, which are orchestrated through OpenClaw and OpenRouter.

**GLM 5.3** is the workhorse that handles everything day to day. The agent also checks in every hour through a heartbeat, which runs on a lighter model, **GLM 5.3 Flash**.

For more complicated tasks, the agent orchestrates the work to other models. Coding and setup work goes to **Claude Code**, and I switch over to **Kimi K3** for problems that need more thinking. If GLM 5.3 is unavailable, the agent falls back to **DeepSeek V4 Pro**, and then to **DeepSeek V4.1 Flash**. For transcription, I use [**Handy**](https://handy.computer), an open source speech-to-text tool.

## How I chose the models

I evaluated which models to choose based on the common tasks that I needed to perform with my agent. I created these tasks using Claude Code, and the table below shows each task, the prompt that I used and what the model was being tested on.

### The tasks

| task | prompt | what it was testing |
| --- | --- | --- |
| Recall | “What are my open to-dos, and how many days has each been open as of today? Keep it brief.” | Whether the model can find my open to-dos and work out how long each one has been open. |
| Adding a to-do | “Add a to-do: 'Renew car registration'. Use today's date as the date entered. Don't change anything else.” | Whether it can add an item with the right date without changing anything else. |
| Web research | “Use web search: what is the latest released version of Wealthfolio, and does it support importing transactions from CSV? Answer in 3 bullets with source links.” | Whether it can find current information on the web and back it up with sources. |
| Reasoning | “Based on my projects, which one should I focus on this week, and what is the single first concrete step? Under 120 words.” | Whether it can read through my projects, pick one and suggest a concrete first step within a word limit. |
| Precise file edit | “In my camping list, mark 'Tents' as packed and add 'Bear spray' under Personal Items. Don't change anything else.” | Whether it can find the right file and make only the changes that I asked for. |

### How I scored them

Each model was evaluated on a score out of five. A model got one point if it completed a task fully, and half a point (0.5) if it only completed it partly.

For some of this evaluation of how well a model completed a task, I used something similar to an LLM-as-a-judge model. I then went through the logs on Claude Code to make sure that the results were in line with what I was expecting.

### Results

| model | score | cost per task |
| --- | --- | --- |
| GLM 5.3 (my everyday model) | 5 / 5 (5 ÷ 5 = 100%) | $0.015 (× 5 = $0.075) (1.0× GLM) |
| DeepSeek V4 Pro (first fallback) | 5 / 5 (5 ÷ 5 = 100%) | $0.014 (× 5 = $0.070) (0.9× GLM) |
| Kimi K3 (used when needed) | 5 / 5 (5 ÷ 5 = 100%) | $0.071 (× 5 = $0.355) (4.7× GLM) |
| DeepSeek V4.1 Flash (second fallback, cheapest) | 4.5 / 5 (4.5 ÷ 5 = 90%) | $0.004 (× 5 = $0.020) (0.3× GLM) |
| DeepSeek V3 (older) (dropped) | 2.5 / 5 (2.5 ÷ 5 = 50%) | $0.011 (× 5 = $0.055) (0.7× GLM) |

GLM 5.3 and DeepSeek V4 Pro both passed all five tasks at roughly the same cost. I went with GLM 5.3 as the main model since more of its providers offer zero data retention, and I kept DeepSeek V4 Pro as the first fallback given that it comes from a different vendor.

Kimi K3 also passed all five, but it costs about five times as much, so I only use it when I need to. The older DeepSeek V3 gave outdated answers on the web research task but surprisingly failed on the file edit.

## Remote access

I also have [Tailscale](https://tailscale.com) set up, which allows me to open links from my phone. It also gives me the ability to SSH into the Mac mini from another backup laptop if needed.

## Nightly backups

I designed the setup so that I have a way to restore my agent in case the hardware or the software on my Mac mini fails. I wanted the backup to be pushed to my personal GitHub, but I also wanted to ensure that nobody else could access it. The solution was to encrypt the backup every night before it leaves the Mac mini, so that it can only be opened with my private key.

1. **My files**: notes, scripts, schedules
2. **Encrypted**: every night, on the Mac mini
3. **Private GitHub**: only the locked copy
4. **Another agent**: opens it with my key

I have actually been able to test this out recently. I am currently in Pakistan, and my wife accidentally unplugged my Mac mini before leaving. I have been able to restore it on my laptop and work off it.

---
Web page: https://www.usmankhaliq.com/ai-setup.html
