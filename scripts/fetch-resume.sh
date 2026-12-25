#!/bin/sh
# Downloads the latest resume PDF from the ltrush/resume repo
set -e
curl -fsSL --retry 3 -o src/assets/Luke_Trusheim_Resume.pdf \
  https://raw.githubusercontent.com/ltrush/resume/main/dist/Luke_Trusheim_Resume.pdf
