#!/usr/bin/env bash
# Lance les tests SQL sur un Postgres local : base neuve, shim Supabase, migrations, tests.
# Usage : PGHOST=/var/tmp/latour-pg PGPORT=54329 ./supabase/tests/lancer.sh
set -euo pipefail
cd "$(dirname "$0")/.."
P="psql -U ${PGUSER:-postgres} -X -q -v ON_ERROR_STOP=1"
$P -d postgres -c "drop database if exists latour_test" -c "create database latour_test" >/dev/null
$P -d latour_test -f tests/shim_supabase_local.sql >/dev/null
for f in migrations/*.sql; do $P -d latour_test -f "$f" >/dev/null; done
for t in tests/*.test.sql; do $P -d latour_test -f "$t" 2>&1 | sed -n "s/.*NOTICE:  //p; /ERROR/p; /^---/p"; done
