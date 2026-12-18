# code-reviewer

Shows how to ship a **custom agent** and a **skill** together. The agent uses the skill as its checklist, and the skill can also be used on its own.

```text
code-reviewer/
├── plugin.json
├── skills/
│   └── review-checklist/
│       └── SKILL.md                    # portable skill (Agent Plugins location)
└── com.github.copilot/
    └── agents/
        └── reviewer.agent.md           # Copilot-specific custom agent
```

Skills live in `skills/`, which is portable across surfaces that support Agent Plugins. Custom agents are Copilot-specific, so they live in the `com.github.copilot/` namespace directory.

Plugin agents are namespaced as `PLUGIN:AGENT`, so this one is `code-reviewer:reviewer`. After installing, in Copilot CLI run `/agent` and pick it, or start a session with it:

```shell
copilot --agent code-reviewer:reviewer
```

Then ask:

> Review my changes.
