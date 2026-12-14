#!/bin/sh
# Banners of Peakkk launcher: uses the system SDL2 when there is one, otherwise the copy bundled in lib/.
here="$(cd "$(dirname "$0")" && pwd)"
if ! ldconfig -p 2>/dev/null | grep -q 'libSDL2-2.0.so.0'; then
  export LD_LIBRARY_PATH="$here/lib${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"
fi
exec "$here/peakkk" "$@"
