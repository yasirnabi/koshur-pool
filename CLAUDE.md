@AGENTS.md

# Koshur Pool

Mobile app (Expo SDK 58, iOS first) connecting Kashmiri people and groups worldwide. Search by place + skill + need.

- Read `docs/HANDOFF.md` for current state and `docs/BACKLOG.md` for the task list.
- Use the `koshur-dev` subagent (`.claude/agents/koshur-dev.md`) for MVP work. It holds the stack, design direction, ask-first rules and security rules.
- Native iOS UI only (NativeTabs, @expo/ui, Liquid Glass, SF Symbols). No custom UI kit.
- Secrets live in `.env.local` only. Never touch the Supabase service_role key.
