"""
Example: Discovering interactive elements on a page.
Useful for understanding the structure of a rendered page before writing targeted tests.
"""
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page()
    page.goto('http://localhost:3000')
    page.wait_for_load_state('networkidle')

    # Find all buttons
    buttons = page.locator('button').all()
    print(f"Found {len(buttons)} buttons:")
    for btn in buttons:
        print(f"  - text: '{btn.text_content().strip()}', visible: {btn.is_visible()}")

    # Find all links
    links = page.locator('a').all()
    print(f"\nFound {len(links)} links:")
    for link in links:
        href = link.get_attribute('href') or ''
        print(f"  - text: '{link.text_content().strip()}', href: {href}")

    # Find all inputs
    inputs = page.locator('input, textarea, select').all()
    print(f"\nFound {len(inputs)} form elements:")
    for inp in inputs:
        input_type = inp.get_attribute('type') or 'text'
        name = inp.get_attribute('name') or inp.get_attribute('data-testid') or 'unnamed'
        print(f"  - type: {input_type}, name: {name}")

    # Find all data-testid elements
    testids = page.locator('[data-testid]').all()
    print(f"\nFound {len(testids)} data-testid elements:")
    for el in testids:
        testid = el.get_attribute('data-testid')
        tag = el.evaluate('el => el.tagName.toLowerCase()')
        print(f"  - testid: '{testid}', tag: {tag}")

    # Take a full-page screenshot
    page.screenshot(path='/tmp/element-discovery.png', full_page=True)
    print("\nScreenshot saved to /tmp/element-discovery.png")

    browser.close()
