"""Refresh the bilingual static digest and capsule pool from GitHub's public repository search."""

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

ROUTES = (
    ("packs", "Modpacks", "模组包"),
    ("kits", "Templates & Kits", "模板与工具包"),
    ("apis", "API Directory", "API 导航"),
    ("digest", "Daily Digest", "每日摘要"),
    ("playbooks", "Playbooks", "行动手册"),
    ("studio", "Studio", "工作室"),
)

STARTER_REPOS = (
    "microsoft/vscode", "facebook/react", "python/cpython",
    "nodejs/node", "torvalds/linux", "tensorflow/tensorflow",
)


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


USES = {
    "packs": ("Choose a skill pack and inspect its files.", "选一个技能包，看看里面有哪些文件。"),
    "kits": ("Browse reusable workflow templates.", "浏览可以复用的工作流模板。"),
    "apis": ("Compare providers for your next project.", "按创作场景挑选模型服务商。"),
    "digest": ("Explore today's open-source projects.", "看看本期收录的开源项目。"),
    "playbooks": ("Copy a setup command or a writing workflow.", "复制一条安装命令或写作流程。"),
    "studio": ("Review working samples and project scope.", "查看样板与可交付范围。"),
}
REPO_USES = (
    ("Explore a code editor and its extension system.", "了解代码编辑器和扩展系统。"),
    ("Build interfaces with reusable components.", "用可复用的组件搭建界面。"),
    ("Explore the implementation of Python.", "阅读 Python 解释器的实现。"),
    ("Run JavaScript outside the browser.", "在浏览器之外运行 JavaScript。"),
    ("Study the Linux kernel source tree.", "浏览 Linux 内核的源码结构。"),
    ("Explore machine learning models and tools.", "探索机器学习模型与工具。"),
)


def build_capsules(entries):
    summaries = {item["repo"]: item["summary"] for item in entries}
    for repo, (en, zh) in zip(STARTER_REPOS, REPO_USES):
        summaries[repo] = {"en": en, "zh": zh}
    pool = [
        {"id": f"route-{slug}", "title": {"en": en, "zh": zh}, "url": f"/{slug}/",
         "use": {"en": USES[slug][0], "zh": USES[slug][1]}, "tag": {"en": "Explore", "zh": "站内探索"}}
        for slug, en, zh in ROUTES
    ]
    seen = set()
    for repo in [*STARTER_REPOS, *(entry["repo"] for entry in entries)]:
        if not SAFE_NAME.fullmatch(repo) or EXCLUDE.search(repo) or repo.lower() in seen:
            continue
        seen.add(repo.lower())
        pool.append({
            "id": "gh-" + repo.lower(),
            "title": {"en": repo, "zh": repo},
            "url": "https://github.com/" + repo,
            "use": {key: value.split(". Latest push")[0].rstrip(".") + ("." if key == "en" else "")
                    for key, value in summaries[repo].items()},
            "tag": {"en": "Open source", "zh": "开源项目"},
        })
    if len(pool) < 12:
        raise RuntimeError("Capsule pool must contain at least 12 entries.")
    return pool


def write_json(path, data):
    content = json.dumps(data, ensure_ascii=False, indent=2) + "\n"
    if path.exists() and path.read_text(encoding="utf-8") == content:
        return
    path.parent.mkdir(parents=True, exist_ok=True)
    temp = path.with_suffix(".tmp")
    temp.write_text(content, encoding="utf-8")
    temp.replace(path)


def main():
    today = dt.datetime.now(dt.timezone.utc).date()
    entries = summarize(search(today), today)
    digest = {"updated": today.isoformat(), "sample": False, "entries": entries}
    pool_path = OUTPUT.with_name("capsule-pool.json")
    capsules = build_capsules(entries)
    write_json(OUTPUT, digest)
    write_json(pool_path, capsules)


if __name__ == "__main__":
    main()
