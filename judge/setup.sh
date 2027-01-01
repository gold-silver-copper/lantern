#!/bin/sh
# What the judge needs beside it, on a runner: the older Lantern its songs are of, the champion with the net, and the engine the net runs in.
set -e
git clone -q https://github.com/gold-silver-copper/muzyka.git /tmp/lantern && git -C /tmp/lantern checkout -q db3aba61c812556c4f2bcb11d7fcf65527deb792
git clone -q --depth 1 --branch bakeoff/judge https://github.com/gold-silver-copper/amenable.git /tmp/amenable
(cd /tmp/amenable && npm install --no-save --ignore-scripts --silent onnxruntime-web@1.31.1)
