"""
Example: Capturing browser console logs during automation.
Useful for debugging client-side errors, API call failures, and React hydration issues.
"""
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page()

    # Collect console messages
    console_messages = []

    def handle_console(msg):
        console_messages.append({
            'type': msg.type,
            'text': msg.text,
            'location': msg.location
        })

    page.on('console', handle_console)

    # Also capture uncaught errors
    errors = []
    page.on('pageerror', lambda err: errors.append(str(err)))

    # Navigate and interact
    page.goto('http://localhost:3000')
    page.wait_for_load_state('networkidle')

    # Print collected console output
    print("=== Console Messages ===")
    for msg in console_messages:
        prefix = {'error': 'ERROR', 'warning': 'WARN', 'info': 'INFO'}.get(msg['type'], 'LOG')
        print(f"[{prefix}] {msg['text']}")

    if errors:
        print("\n=== Uncaught Errors ===")
        for err in errors:
            print(f"  {err}")
    else:
        print("\nNo uncaught errors.")

    browser.close()
