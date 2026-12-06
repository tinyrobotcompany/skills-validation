#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
if [ -x .artifacts/dotnet/dotnet ]; then DOTNET="$(pwd)/.artifacts/dotnet/dotnet"; else DOTNET=dotnet; fi
export DOTNET_CLI_TELEMETRY_OPTOUT=1
exec "$DOTNET" run --project fixtures/recruitment/backend/Recruitment.csproj --no-launch-profile
