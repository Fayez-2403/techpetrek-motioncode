"""Shot list dispatcher: each version of Feed ka Muqabla keeps its own shot file (BERTH_VER picks it)."""
import os

_V = os.environ.get("BERTH_VER", "v1")
if _V == "v4":
    from .shots_v4 import *          # noqa: F401,F403
    from .shots_v4 import CUT, shot_at, events   # noqa: F401
elif _V == "v2":
    from .shots_v2 import *          # noqa: F401,F403
    from .shots_v2 import CUT, shot_at, events   # noqa: F401
elif _V == "v1":
    from .shots_v1 import *          # noqa: F401,F403
    from .shots_v1 import CUT, shot_at, events   # noqa: F401
else:
    from .shots_v3 import *          # noqa: F401,F403
    from .shots_v3 import CUT, shot_at, events   # noqa: F401
