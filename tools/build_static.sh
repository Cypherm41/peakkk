#!/bin/sh
# Builds a self-contained Linux executable: SDL2 is compiled from source and linked statically (its X11, Wayland, audio
# backends are still loaded from the system at run time), so the result needs nothing installed except a normal desktop.
# Usage: tools/build_static.sh      -> dist/peakkk and dist/peakkk-linux-<arch>.tar.gz
# Needs: gcc, cmake, git, and the SDL2 build dependencies (on Debian/Ubuntu:
#   sudo apt install build-essential cmake git libx11-dev libxext-dev libxcursor-dev libxi-dev libxrandr-dev libxss-dev \
#        libxkbcommon-dev libwayland-dev wayland-protocols libasound2-dev libpulse-dev libdecor-0-dev libegl1-mesa-dev libgl-dev)
set -e
cd "$(dirname "$0")/.."
SDL_TAG=release-2.30.9
ARCH=$(uname -m)
PREFIX="$PWD/build/sdl-static"
if [ ! -f "$PREFIX/lib/libSDL2.a" ]; then
  mkdir -p build
  [ -d build/sdl-src ] || git clone -q --depth 1 --branch "$SDL_TAG" https://github.com/libsdl-org/SDL.git build/sdl-src
  mkdir -p build/sdl-src/b && (cd build/sdl-src/b &&
    cmake .. -DCMAKE_BUILD_TYPE=Release -DSDL_SHARED=OFF -DSDL_STATIC=ON -DSDL_TEST=OFF \
      -DSDL_X11_SHARED=ON -DSDL_WAYLAND_SHARED=ON -DSDL_PULSEAUDIO_SHARED=ON -DSDL_ALSA_SHARED=ON \
      -DSDL_PIPEWIRE_SHARED=ON -DSDL_LIBDECOR_SHARED=ON -DSDL_KMSDRM=OFF -DSDL_JACK=OFF -DSDL_SNDIO=OFF \
      -DSDL_OSS=OFF -DCMAKE_INSTALL_PREFIX="$PREFIX" >/dev/null &&
    make -j"$(nproc)" install >/dev/null)
fi
make build/game_native.o
mkdir -p dist
gcc -std=c99 -O2 -fno-math-errno -Isdl -Ic -I"$PREFIX/include/SDL2" -D_REENTRANT sdl/main.c build/game_native.o \
    -o dist/peakkk "$PREFIX/lib/libSDL2.a" -lm -ldl -lpthread -lrt
strip dist/peakkk && chmod +x dist/peakkk
D=dist/peakkk-linux-$ARCH
rm -rf "$D" && mkdir -p "$D"
cp dist/peakkk "$D/peakkk"
cat > "$D/HOW TO PLAY.txt" <<'T'
Banners of Peakkk

1. Extract this archive with your file manager (right-click > Extract).
2. Double-click the file "peakkk" to start the game.
   If your file manager asks, choose "Run" / "Execute". If it opens as text or does nothing, right-click "peakkk",
   open Properties > Permissions and tick "Allow executing file as program" (or "Is executable"), then double-click again.

Press F1 in the game for the controls. Everything else is in the README on GitHub.
T
tar -C dist -czf "$D.tar.gz" "peakkk-linux-$ARCH"
echo "built dist/peakkk and $D.tar.gz"; ls -l dist/peakkk "$D.tar.gz"
