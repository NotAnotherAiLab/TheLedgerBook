#!/usr/bin/env bash
# update-changelog.sh — Auto-update CHANGELOG.md from git commits since last release
#
# Reads commits between the last version tag (or last dated entry in CHANGELOG.md)
# and HEAD, formats them under the [Unreleased] section using Keep a Changelog format.
#
# Usage: ./scripts/update-changelog.sh [--dry-run]
#
# Conventional commit mapping:
#   feat:      → Added
#   fix:       → Fixed
#   security:  → Security
#   perf|refactor|docs|chore|style|test|ci|build|revert → Changed
#   everything else → Changed
#
# Exit codes: 0 = success (changelog updated), 2 = no changes needed, 1 = error

set -euo pipefail

DRY_RUN=false
if [[ "${1:-}" == "--dry-run" ]]; then
  DRY_RUN=true
fi

REPO_ROOT="$(cd "$(dirname "$0")/.." && pwd)"
CHANGELOG="$REPO_ROOT/CHANGELOG.md"

cd "$REPO_ROOT"

# ── Find the anchor: last version tag or last dated entry ────────────────────

ANCHOR=""

# Try git tags first
LAST_TAG=$(git tag --sort=-creatordate 2>/dev/null | head -1 || true)
if [[ -n "$LAST_TAG" ]]; then
  ANCHOR="$LAST_TAG"
else
  # Fall back to parsing CHANGELOG.md for the first version header after [Unreleased]
  if [[ -f "$CHANGELOG" ]]; then
    FOUND_UNRELEASED=false
    while IFS= read -r line; do
      if [[ "$line" =~ ^##[[:space:]]+\[Unreleased\] ]]; then
        FOUND_UNRELEASED=true
        continue
      fi
      if $FOUND_UNRELEASED && [[ "$line" =~ ^##[[:space:]]+\[([0-9]+\.[0-9]+\.[0-9]+)\] ]]; then
        ANCHOR="v${BASH_REMATCH[1]}"
        break
      fi
    done < "$CHANGELOG"
  fi
fi

if [[ -z "$ANCHOR" ]]; then
  echo "⚠ No version tag or dated entry found — using first commit as anchor"
  ANCHOR=$(git rev-list --max-parents=0 HEAD)
fi

# ── Get commits since anchor ─────────────────────────────────────────────────

# Resolve the anchor to a commit hash (rev-list -n1 only succeeds for valid refs)
ANCHOR_COMMIT=$(git rev-list -n1 "$ANCHOR" 2>/dev/null || true)
if [[ -z "$ANCHOR_COMMIT" ]]; then
  # Anchor from changelog but no matching git tag — use first commit
  echo "⚠ Could not resolve '$ANCHOR' as a git ref — using first commit"
  ANCHOR_COMMIT=$(git rev-list --max-parents=0 HEAD)
fi

COMMITS=$(git log "$ANCHOR_COMMIT..HEAD" --no-merges --format='%s' 2>/dev/null || true)

if [[ -z "$COMMITS" ]]; then
  echo "✓ No new commits since $ANCHOR — changelog is up to date"
  exit 2
fi

# ── Parse and categorize commits ─────────────────────────────────────────────

declare -A SECTIONS
SECTIONS=(
  ["Added"]=""
  ["Changed"]=""
  ["Fixed"]=""
  ["Security"]=""
)

while IFS= read -r msg; do
  [[ -z "$msg" ]] && continue

  # Extract conventional commit type
  commit_regex='^([a-z]+)(\([^)]*\))?:[[:space:]]*(.*)'
  if [[ "$msg" =~ $commit_regex ]]; then
    type="${BASH_REMATCH[1]}"
    description="${BASH_REMATCH[3]}"
  else
    type=""
    description="$msg"
  fi

  # Map to changelog section
  case "$type" in
    feat)     section="Added" ;;
    fix)      section="Fixed" ;;
    security) section="Security" ;;
    *)        section="Changed" ;;
  esac

  # Capitalize first letter of description
  description="$(echo "$description" | awk '{print toupper(substr($0,1,1)) substr($0,2)}')"

  SECTIONS["$section"]="${SECTIONS["$section"]}- $description"$'\n'
done <<< "$COMMITS"

# ── Build new [Unreleased] block ─────────────────────────────────────────────

NEW_BLOCK="## [Unreleased]"$'\n'
HAS_CONTENT=false

for section in Added Changed Fixed Security; do
  content="${SECTIONS["$section"]}"
  if [[ -n "$content" ]]; then
    NEW_BLOCK+=$'\n'"### $section"$'\n'
    NEW_BLOCK+="$content"
    HAS_CONTENT=true
  fi
done

if ! $HAS_CONTENT; then
  echo "✓ No conventional commits to add"
  exit 2
fi

# ── Update CHANGELOG.md ──────────────────────────────────────────────────────

if $DRY_RUN; then
  echo "── Dry run — would write: ──"
  echo "$NEW_BLOCK"
  exit 0
fi

# Check if [Unreleased] section already exists
if grep -q '^## \[Unreleased\]' "$CHANGELOG"; then
  # Replace existing [Unreleased] block up to the next ## header
  TEMP=$(mktemp)
  IN_UNRELEASED=false
  while IFS= read -r line; do
    if [[ "$line" =~ ^##[[:space:]]+\[Unreleased\] ]]; then
      IN_UNRELEASED=true
      echo "$NEW_BLOCK" >> "$TEMP"
      continue
    fi
    if $IN_UNRELEASED && [[ "$line" =~ ^##[[:space:]]+\[ ]]; then
      IN_UNRELEASED=false
      echo "$line" >> "$TEMP"
      continue
    fi
    if $IN_UNRELEASED; then
      continue  # skip old unreleased content
    fi
    echo "$line" >> "$TEMP"
  done < "$CHANGELOG"
  mv "$TEMP" "$CHANGELOG"
else
  # Insert after the header description line
  TEMP=$(mktemp)
  INSERTED=false
  while IFS= read -r line; do
    echo "$line" >> "$TEMP"
    # Insert after "Format based on Keep a Changelog" line
    if ! $INSERTED && [[ "$line" =~ ^Format[[:space:]]+based ]]; then
      echo "" >> "$TEMP"
      echo "$NEW_BLOCK" >> "$TEMP"
      INSERTED=true
    fi
  done < "$CHANGELOG"
  mv "$TEMP" "$CHANGELOG"
fi

# Count entries
ENTRY_COUNT=$(echo "$COMMITS" | grep -c . || true)
echo "✓ CHANGELOG.md updated with $ENTRY_COUNT commits since $ANCHOR"
exit 0
