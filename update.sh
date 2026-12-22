#!/bin/bash
set -e

git config --global user.name "github-actions[bot]"
git config --global user.email "41898282+github-actions[bot]@users.noreply.github.com"
pipx install git-filter-repo

PACKAGES=("scratch-gui" "scratch-blocks" "scratch-vm" "scratch-render" "scratch-storage" "scratch-paint")
REPOS=("TurboWarp" "TurboWarp" "TurboWarp" "TurboWarp" "TurboWarp" "PenguinMod-Port")
# in case we ever need to upstream from a repo that isn't turbowarp, like pmod or ultrabox
MONOREPO_DIR=$(pwd)

for i in "${!PACKAGES[@]}"; do
    PKG="${PACKAGES[$i]}"
    REPO="${REPOS[$i]}"
    cd "$MONOREPO_DIR/.."
    rm -rf "temp-$PKG"
    git clone "https://github.com/$REPO/$PKG.git" "temp-$PKG"
    cd "temp-$PKG"
    git filter-repo --to-subdirectory-filter "$PKG" --force
    git remote add monorepo "$MONOREPO_DIR"

    BRANCH_NAME="upstream-sync-$PKG"
    git push -f monorepo HEAD:refs/heads/"$BRANCH_NAME"
    cd "$MONOREPO_DIR"
    git fetch origin main || true

    set +e
    git merge-base --is-ancestor "$BRANCH_NAME" "origin/main" 2>/dev/null
    IS_ANCESTOR_REMOTE=$?
    git merge-base --is-ancestor "$BRANCH_NAME" "main" 2>/dev/null
    IS_ANCESTOR_LOCAL=$?
    set -e

    if [ $IS_ANCESTOR_REMOTE -eq 0 ] || [ $IS_ANCESTOR_LOCAL -eq 0 ]; then
        git push origin --delete "$BRANCH_NAME" || true
        rm -rf "../temp-$PKG"
        continue
    fi

    OLD_SHA=$(git ls-remote origin "refs/heads/$BRANCH_NAME" 2>/dev/null | awk '{print $1}' || true)
    NEW_SHA=$(git rev-parse "$BRANCH_NAME")

    if [ "$OLD_SHA" != "$NEW_SHA" ]; then
        git push -f origin "$BRANCH_NAME"
    fi

    if git rev-parse --verify "origin/main" >/dev/null 2>&1; then
        BASE_REF="origin/main"
    else
        BASE_REF="main"
    fi

    COMMIT_LIST=$(git log --pretty=format:"- \`%h\` %s" "$BASE_REF..$BRANCH_NAME")
    BODY_FILE=$(mktemp)
    {
        printf "Automated upstream sync for \`%s\`. PLS REVIEW\n\n### Commits\n\n" "$PKG"
        if [ -n "$COMMIT_LIST" ]; then
            printf "%s\n" "$COMMIT_LIST"
        else
            printf "No new commits.\n"
        fi
    } > "$BODY_FILE"

    if [ "$(wc -c < "$BODY_FILE")" -gt 65000 ]; then
        awk '{total += length($0) + 1; if (total > 64000) {print "\n... (commit list truncated due to GitHub PR body limit)"; exit} print}' "$BODY_FILE" > "${BODY_FILE}.tmp"
        mv "${BODY_FILE}.tmp" "$BODY_FILE"
    fi

    set +e
    PR_NUMBER=$(gh pr list --head "$BRANCH_NAME" --state open --json number --jq '.[0].number // empty')
    set -e

    if [ -z "$PR_NUMBER" ]; then
        gh pr create \
            --head "$BRANCH_NAME" \
            --base main \
            --title "Upstream sync: $PKG ($(date +%Y-%m-%d))" \
            --body-file "$BODY_FILE" \
            -r supervoidcoder,ampelc,someCatinTheWorld
    else
        gh pr edit "$PR_NUMBER" \
            --title "Upstream sync: $PKG ($(date +%Y-%m-%d))" \
            --body-file "$BODY_FILE"
        if [ "$OLD_SHA" != "$NEW_SHA" ]; then
            gh pr comment "$PR_NUMBER" --body "ive updated this branch pls review"
        fi
    fi

    rm -f "$BODY_FILE"
    rm -rf "../temp-$PKG"
done
