---
name: webapp-testing
description: Toolkit for interacting with and testing the GetShreddedApp PWA using Playwright. Use for verifying frontend functionality, debugging UI behavior, capturing browser screenshots, viewing browser logs, and validating user flows (onboarding, logging, weekly check-in). Supports both visual inspection and automated interaction testing.
---

# Web Application Testing

To test the GetShreddedApp PWA, write native Python Playwright scripts.

**Helper Scripts Available**:
- `scripts/with_server.py` — Manages Next.js dev server lifecycle automatically

**Always run scripts with `--help` first** to see usage. DO NOT read the source until you try running the script first and find that a customized solution is absolutely necessary. These scripts can be very large and thus pollute your context window. They exist to be called directly as black-box scripts rather than ingested into your context window.

## Decision Tree: Choosing Your Approach

```
Task → Is the Next.js dev server already running?
    ├─ No → Run: python .claude/skills/webapp-testing/scripts/with_server.py --server "npm run dev" --port 3000 -- python your_test.py
    │
    └─ Yes → Reconnaissance-then-action:
        1. Navigate and wait for networkidle
        2. Take screenshot or inspect DOM
        3. Identify selectors from rendered state
        4. Execute actions with discovered selectors
```

## Example: Testing with Server Management

**Start Next.js dev server and run test:**
```bash
python .claude/skills/webapp-testing/scripts/with_server.py \
  --server "npm run dev" --port 3000 \
  -- python your_test.py
```

**Basic test script (server managed by with_server.py):**
```python
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page()
    page.goto('http://localhost:3000')
    page.wait_for_load_state('networkidle')  # CRITICAL: Wait for Next.js hydration
    # ... your test logic
    browser.close()
```

## GetShreddedApp Test Patterns

### Onboarding Flow Test
```python
# Navigate through onboarding questions
page.goto('http://localhost:3000/onboarding')
page.wait_for_load_state('networkidle')

# Verify question cards are displayed
cards = page.locator('[data-testid="option-card"]').all()
assert len(cards) > 0, "No option cards found on onboarding screen"

# Select an option and proceed
cards[0].click()
page.locator('button:has-text("Next")').click()
page.wait_for_load_state('networkidle')

# Screenshot for visual verification
page.screenshot(path='/tmp/onboarding-step2.png', full_page=True)
```

### Dashboard Verification
```python
page.goto('http://localhost:3000/dashboard')
page.wait_for_load_state('networkidle')

# Check macro gauge is rendered
assert page.locator('[data-testid="calorie-gauge"]').is_visible()

# Screenshot the full dashboard
page.screenshot(path='/tmp/dashboard.png', full_page=True)
```

### Snap & Log Camera Test
```python
page.goto('http://localhost:3000/log')
page.wait_for_load_state('networkidle')

# Open camera/photo modal
page.locator('[data-testid="snap-log-button"]').click()
page.wait_for_selector('[data-testid="camera-modal"]')

page.screenshot(path='/tmp/snap-log-modal.png')
```

## Reconnaissance-Then-Action Pattern

1. **Inspect rendered DOM**:
   ```python
   page.screenshot(path='/tmp/inspect.png', full_page=True)
   content = page.content()
   page.locator('button').all()
   ```

2. **Identify selectors** from inspection results

3. **Execute actions** using discovered selectors

## Common Pitfall

- **Don't** inspect the DOM before waiting for `networkidle` on Next.js pages — React hydration won't be complete
- **Do** wait for `page.wait_for_load_state('networkidle')` before any inspection
- **Do** use `data-testid` attributes in components for reliable selector targeting

## Best Practices

- **Use bundled scripts as black boxes** — run `--help`, then invoke directly
- Use `sync_playwright()` for synchronous scripts
- Always close the browser when done
- Use descriptive selectors: `data-testid=`, `text=`, `role=`, or CSS selectors
- Add appropriate waits: `page.wait_for_selector()` or `page.wait_for_timeout()`
- Save screenshots to `/tmp/` for visual inspection
- For PWA testing, verify the service worker registration and manifest
