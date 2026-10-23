import re
from typing import Optional

MAX_RETRIES = 3
PATTERN = re.compile(r"^(?P<key>[A-Z_]+)=(\d+)$")

@dataclass
class Config:
    name: str = "x"
    def load(self, path: Optional[str] = None) -> dict:
        """Load the config."""
        value = f"{self.name!r}: {len(path):>4}"
        print("%s %d" % (path, 42), ...)
        return {"key": None, "n": 0x1F, "ok": True}
