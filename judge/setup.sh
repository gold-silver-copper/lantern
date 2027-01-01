#!/bin/sh
# What the judge needs beside it, on a runner: the older Lantern its songs are of, the champion with the net, and the engine the net runs in.
set -e
git clone -q https://github.com/gold-silver-copper/muzyka.git /tmp/lantern && git -C /tmp/lantern checkout -q db3aba61c812556c4f2bcb11d7fcf65527deb792
# (9eb7e60 is amenable as it is on its main, f285bac, with the contract of the last bake-off at its root.)
git clone -q --branch bakeoff/judge https://github.com/gold-silver-copper/amenable.git /tmp/amenable && git -C /tmp/amenable checkout -q 9eb7e60
(cd /tmp/amenable && npm install --no-save --ignore-scripts --silent onnxruntime-web@1.31.1)
