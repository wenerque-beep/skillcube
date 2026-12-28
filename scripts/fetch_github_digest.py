"""Refresh a bilingual static digest from GitHub's public repository search."""

import datetime as dt
import json
import os
from pathlib import Path
import re
from urllib.parse import urlencode
from urllib.request import Request, urlopen

OUTPUT = Path(__file__).resolve().parents[1] / "public/data/daily-digest.json"
SEARCH = "https://api.github.com/search/repositories"
# Summarize structured metadata. Do not republish arbitrary repository descriptions.
TOPICS = {
    "agent-skills": ("reusable agent skills", "可复用的智能体技能"),
    "claude-skills": ("Claude skills", "Claude 技能"),
    "ai-workflow": ("AI workflows", "AI 工作流"),
    "ai-agents": ("AI agents", "AI 智能体"),
    "agentic-workflow": ("agent workflows", "智能体工作流"),
}
SAFE_NAME = re.compile(r"[a-zA-Z0-9_.-]+/[a-zA-Z0-9_.-]+")
EXCLUDE = re.compile(r"xiaohongshu|xianyu|afdian|feishu|wechat|alipay|rmb|freebie|cheat|grey.market", re.I)


def search(today):
    since = today - dt.timedelta(days=14)
    headers = {"Accept": "application/vnd.github+json", "User-Agent": "SkillCube-Digest"}
    token = os.getenv("GITHUB_TOKEN", "").strip()
    if token:
        headers["Authorization"] = f"Bearer {token}"
    items = []
    for topic in TOPICS:
        query = f"topic:{topic} pushed:>={since} stars:>=100 archived:false fork:false"
        params = urlencode(dict(q=query, sort="stars", order="desc", per_page=12))
        request = Request(SEARCH + "?" + params, headers=headers)
        with urlopen(request, timeout=25) as response:
            result = json.load(response)
        if result.get("incomplete_results"):
            raise RuntimeError("Incomplete search. Keeping previous digest.")
        items.extend(result["items"])
    return items


def summarize(items, today):
    rows = {}
    for item in items:
        repo = item["full_name"]
        topics = item.get("topics", [])
        kind = next((value for key, value in TOPICS.items() if key in topics), None)
        if not kind or not SAFE_NAME.fullmatch(repo) or EXCLUDE.search(repo):
            continue
        pushed = dt.date.fromisoformat(item["pushed_at"][:10])
        if not 0 <= (today - pushed).days <= 14 or item.get("archived") or item.get("fork"):
            continue
        language = item.get("language") or "—"
        stars = item["stargazers_count"]
        if not isinstance(stars, int) or stars < 100 or EXCLUDE.search(language):
            continue
        # Use a second topic to give readers a more specific discovery cue.
        tags = {
            "rag": ("retrieval-augmented generation", "检索增强生成"),
            "mcp": ("MCP integrations", "MCP 集成"),
            "automation": ("automation", "自动化"),
            "llm": ("language models", "大语言模型"),
            "multi-agent": ("multi-agent systems", "多智能体系统"),
        }
        extra = next((v for k, v in tags.items() if k in topics), None)
        en = kind[0] + (" and " + extra[0] if extra else "")
        zh = kind[1] + ("与" + extra[1] if extra else "")
        rows[repo] = {
            "repo": repo, "stars": stars, "language": language,
            "summary": {
                "en": f"A project focused on {en}. Latest push on {pushed}.",
                "zh": f"项目聚焦{zh}。最近一次推送于 {pushed}。",
            },
            "url": "https://github.com/" + repo,
        }
    if not rows:
        raise RuntimeError("No qualifying repositories. Keeping previous digest.")
    return sorted(rows.values(), key=lambda r: (-r["stars"], r["repo"]))[:6]


def main():
    today = dt.datetime.now(dt.timezone.utc).date()
    entries = summarize(search(today), today)
    data = {"updated": today.isoformat(), "sample": False, "entries": entries}
    content = json.dumps(data, ensure_ascii=False, indent=2) + "\n"
    if OUTPUT.exists() and OUTPUT.read_text(encoding="utf-8") == content:
        return
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    temp = OUTPUT.with_suffix(".tmp")
    temp.write_text(content, encoding="utf-8")
    temp.replace(OUTPUT)


if __name__ == "__main__":
    main()
