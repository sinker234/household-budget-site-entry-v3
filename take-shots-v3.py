import os
from camoufox.sync_api import Camoufox

BASE = "http://127.0.0.1:8102"
OUTDIR = "/home/hatch/workspace/makefun-agent/household-build-v3/screenshots"
PROFILE = "/home/hatch/workspace/makefun-agent/camoufox-profile-household-v3"

SHOTS = [
    ("1-dashboard.jpg", "#/", 1280, 1040),
    ("2-planner.jpg", "#/planner", 1280, 1040),
    ("3-reports.jpg", "#/reports", 1280, 1040),
    ("4-dashboard-phone.jpg", "#/", 390, 844),
]

os.makedirs(OUTDIR, exist_ok=True)
os.makedirs(PROFILE, exist_ok=True)

errors = []
external = []

with Camoufox(
    persistent_context=True,
    user_data_dir=PROFILE,
    headless=True,
    canvas_noise=False,
    i_know_what_im_doing=True,
) as ctx:
    page = ctx.pages[0] if ctx.pages else ctx.new_page()
    page.on("console", lambda m: errors.append(f"CONSOLE {m.type}: {m.text[:300]}") if m.type in ("error", "warning") else None)
    page.on("pageerror", lambda e: errors.append(f"PAGEERROR: {str(e)[:400]}"))
    def on_req(req):
        if not req.url.startswith("http://127.0.0.1:8102") and not req.url.startswith("data:"):
            external.append(req.url[:200])
    page.on("request", on_req)
    def show(path, w, h):
        # Hash-only navigation: set the hash directly instead of goto,
        # which hangs waiting for networkidle on a same-document URL.
        page.set_viewport_size({"width": w, "height": h})
        page.evaluate("(p) => { window.location.hash = p; }", path)
        page.wait_for_timeout(1200)
        return page.evaluate("() => { const el = document.querySelector('#view'); return { html_len: el ? el.innerHTML.length : 0, text: el ? el.innerText.slice(0, 120) : 'NO VIEW' }; }")
    # first load: a real navigation so the app boots
    page.set_viewport_size({"width": 1280, "height": 1040})
    page.goto(BASE + "/#/", wait_until="networkidle", timeout=60000)
    page.wait_for_timeout(1200)
    for name, path, w, h in SHOTS:
        view = show(path, w, h)
        print("VIEW", name, view, flush=True)
        out = os.path.join(OUTDIR, name)
        page.screenshot(path=out, type="jpeg", quality=85)
        print("SHOT_SAVED", out, os.path.getsize(out), flush=True)
    # click-through: visit every section at desktop size and check it renders
    for path in ["#/budgets", "#/bills", "#/savings", "#/planner", "#/reports", "#/settings"]:
        view = show(path, 1280, 1040)
        print("SECTION", path, repr(view["text"]), flush=True)
    # phone planner + phone transactions + phone bills
    for path in ["#/planner", "#/transactions", "#/bills"]:
        view = show(path, 390, 844)
        print("PHONE SECTION", path, repr(view["text"]), flush=True)
    # interaction test: quick-add a transaction on the dashboard, check totals move
    show("#/", 1280, 1040)
    before = page.evaluate("() => document.querySelector('#view').innerText.match(/Spent\\n\\$[0-9,]+/)?.[0]")
    page.fill('input[name="merchant"]', 'Test Corner Shop')
    page.fill('input[name="amount"]', '10')
    page.click('#quick-add button[type="submit"]')
    page.wait_for_timeout(800)
    after = page.evaluate("() => document.querySelector('#view').innerText.match(/Spent\\n\\$[0-9,]+/)?.[0]")
    msg = page.evaluate("() => document.querySelector('#quick-add-msg')?.textContent")
    print("QUICKADD before:", before, "after:", after, "msg:", msg, flush=True)
    # interaction test: edit a transaction amount via the prompt dialog
    show("#/transactions", 1280, 1040)
    first_amount = page.evaluate("() => document.querySelector('#tx-body tr td.num')?.textContent")
    page.once("dialog", lambda d: d.accept("30"))
    page.click('#tx-body [data-edit-tx]')
    page.wait_for_timeout(800)
    edited_amount = page.evaluate("() => document.querySelector('#tx-body tr td.num')?.textContent")
    print("EDIT first row amount:", first_amount, "->", edited_amount, flush=True)
    # interaction test: mark a bill paid
    show("#/bills", 1280, 1040)
    page.click('[data-pay-bill]')
    page.wait_for_timeout(800)
    paid_mark = page.evaluate("() => document.querySelector('#view').innerText.includes('marked paid')")
    print("BILL mark-paid visible:", paid_mark, flush=True)
    # interaction test: contribute to a goal
    show("#/savings", 1280, 1040)
    goal_before = page.evaluate("() => document.querySelector('.goal-card .big-number')?.textContent")
    page.fill('.goal-add input[name="amount"]', '50')
    page.click('.goal-add button[type="submit"]')
    page.wait_for_timeout(800)
    goal_after = page.evaluate("() => document.querySelector('.goal-card .big-number')?.textContent")
    print("GOAL contribute:", repr(goal_before), "->", repr(goal_after), flush=True)
    # interaction test: planner extra payment input
    show("#/planner", 1280, 1040)
    extra_before = page.evaluate("() => document.querySelector('#extra-result')?.innerText.slice(0, 120)")
    page.fill('input[name="extra"]', '250')
    page.wait_for_timeout(500)
    extra_after = page.evaluate("() => document.querySelector('#extra-result')?.innerText.slice(0, 160)")
    print("PLANNER extra=100:", repr(extra_before), flush=True)
    print("PLANNER extra=250:", repr(extra_after), flush=True)
    # interaction test: theme toggle persists
    show("#/settings", 1280, 1040)
    page.click('#theme-toggle')
    page.wait_for_timeout(500)
    theme = page.evaluate("() => document.body.dataset.theme")
    print("THEME after toggle:", theme, flush=True)
    page.click('#theme-toggle')
    page.wait_for_timeout(300)
    # interaction test: CSV export button fires without error
    page.click('#export-csv')
    page.wait_for_timeout(500)
    print("CSV clicked, no error so far", flush=True)
    # reset the test mutations so the stored profile stays the clean November record
    page.once("dialog", lambda d: d.accept())
    page.click('#reset-data')
    page.wait_for_timeout(1200)
    clean = page.evaluate("() => document.querySelector('#view') ? document.querySelector('#view').innerText.match(/Spent\\n\\$[0-9,]+/)?.[0] : 'NO VIEW'")
    print("RESET check (Spent should be $7,080 again):", clean, flush=True)
print("ERRORS:", errors if errors else "none")
print("EXTERNAL REQUESTS:", external if external else "none")
print("DONE")
