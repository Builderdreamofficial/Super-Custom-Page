from dataclasses import dataclass


@dataclass
class PageConfig:
    title: str = "Your Title"
    bio: str = "Your bio appears here."
    accent: str = "#7c4dff"
    bg1: str = "#0f172a"
    bg2: str = "#1e293b"
    music_url: str = ""


def normalize_config(payload: dict | None = None) -> PageConfig:
    data = payload or {}
    return PageConfig(
        title=data.get("title", PageConfig.title),
        bio=data.get("bio", PageConfig.bio),
        accent=data.get("accent", PageConfig.accent),
        bg1=data.get("bg1", PageConfig.bg1),
        bg2=data.get("bg2", PageConfig.bg2),
        music_url=data.get("music_url", ""),
    )
