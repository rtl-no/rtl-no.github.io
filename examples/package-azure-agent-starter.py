"""Rebuild the public ZIP using the workflows shown in the bilingual guides."""

from pathlib import Path
import zipfile

ROOT = Path(__file__).resolve().parents[1]
STARTER = ROOT / "examples/azure-agent-starter"
DOWNLOADS = ROOT / "static/examples"


def guide_workflows(language):
    page = ROOT / f"content/ai/software-factories.{language}.md"
    blocks = page.read_text(encoding="utf-8").split("\n```yaml\n")[1:]
    return [block.split("\n```", 1)[0] + "\n" for block in blocks]


def build():
    files = {
        path: (STARTER / path).read_text(encoding="utf-8")
        for path in (
            "README.md",
            "README.no.md",
            "runner/Dockerfile",
            "runner/factory-values.yaml",
            ".github/ISSUE_TEMPLATE/charging-filter-en.md",
            ".github/ISSUE_TEMPLATE/charging-filter-no.md",
        )
    }
    files[".github/workflows/codex-issue.yml"] = (
        DOWNLOADS / "codex-issue.yml"
    ).read_text(encoding="utf-8")
    for name, filename in (("Claude on the catalogue issue", "claude-issue.yml"),
                           ("Catalogue CI", "ci.yml")):
        translations = []
        for lang in ("en", "no"):
            matches = [block for block in guide_workflows(lang)
                       if block.startswith(f"name: {name}\n")]
            if len(matches) != 1:
                raise ValueError(f"Expected one {name} workflow in {lang} guide")
            translations.append(matches[0])
        if translations[0] != translations[1]:
            raise ValueError(f"The two guides disagree on {filename}")
        files[f".github/workflows/{filename}"] = translations[0]

    with zipfile.ZipFile(DOWNLOADS / "azure-agent-starter.zip", "w") as archive:
        for name, content in sorted(files.items()):
            entry = zipfile.ZipInfo(name)
            entry.create_system = 3
            entry.external_attr = 0o100644 << 16
            archive.writestr(entry, content.encode("utf-8"), zipfile.ZIP_DEFLATED)


if __name__ == "__main__":
    build()
