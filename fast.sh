#!/bin/bash
# Fast preview in the open Effectcraft window: ./fast.sh on  (CRT, glows, blurs off)  |  ./fast.sh off  (all back, for renders)
cd "$(dirname "$0")"; CLI="/c/Program Files/ArtCraft/EffectCraft/effectcraft-cli.exe"
[ "$1" = "off" ] && s=fastOff || s=fastOn; "$CLI" --bridge 9877 script "$PWD/scripts/$s.jsx"
