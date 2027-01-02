"""Check the bytes to be published. Never print matching values."""
import re
import subprocess
import sys
from pathlib import PurePosixPath
from candidate import BLOCKED, digest

PRIVATE = re.compile(
    rb"(?i)(?:[a-z0-9._%+-]+@(?:gmail|outlook|hotmail)\.com|"
    rb"(?:access_token|client_secret|api_key|password|relay_key)\s*[:=]\s*[\x22\x27][\w/+=.-]{16,}|"
    rb"(?:eyJ[\w-]{10,}\.[\w-]{10,}\.[\w-]{10,}|sb_secret_[\w-]{12,}))"
)


# Only the approved contact declaration on the public Help pages is exempt.
CONTACT_FILE = "apps/web/app/(platform)/help/Operator.tsx"
CONTACT_LINE = "2be48e550ceca4da271b8c5c85d8fef1dff2a57e043a4ddb5cd5161e0c8aaced"


def contains_private(path, data):
    if path == CONTACT_FILE:
        first, _, body = data.partition(b"\n")
        if digest(first.removesuffix(b"\r")) == CONTACT_LINE:
            data = body
    return bool(PRIVATE.search(data))


def git(*args):
    return subprocess.check_output(["git", *args])


def check(head):
    diff = ["HEAD^", "HEAD"] if head else ["--cached"]
    git("diff", *diff, "--check")
    paths = git("diff", *diff, "--name-only", "--diff-filter=ACMRT", "-z").decode().split("\0")
    failed = []
    count = 0
    for path in filter(None, paths):
        name = PurePosixPath(path)
        data = git("show", ("HEAD:" if head else ":") + path)
        count += 1
        if (name.name.startswith(".env") and name.name != ".env.example"
                or name.suffix.lower() in {".key", ".pem", ".dump", ".log", ".pfx", ".har"}
                or len(data) > 5_000_000 or BLOCKED.search(data) or contains_private(path, data)):
            failed.append(path)
    if failed:
        raise SystemExit("Review before publication: " + ", ".join(failed))
    if not count:
        raise SystemExit("No changed files checked")
    print("Checked", count, "files for credentials, personal addresses, sizes and whitespace")


if __name__ == "__main__":
    check(sys.argv[1:] == ["--head"])
