from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright, expect
import os
root=Path(__file__).resolve().parents[1]
server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=root))
Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/'
try:
    with sync_playwright() as p:
        browser=p.chromium.launch(headless=True,executable_path=os.getenv('CHROMIUM_PATH'),channel=os.getenv('PLAYWRIGHT_CHANNEL'))
        page=browser.new_page(viewport={'width':1440,'height':1120})
        errors=[]; external=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.on('request',lambda req:external.append(req.url) if not req.url.startswith(url) else None)
        page.goto(url)
        expect(page.locator('.project')).to_have_count(10)
        expect(page.locator('.project-update')).to_have_count(10)
        expect(page.locator('.earlier-card')).to_have_count(9)
        expect(page.get_by_role('link',name='Open StudyEase live demo')).to_have_attribute('href','https://bsse23-060.github.io/StudyEase/')
        expect(page.locator('.try')).to_have_count(10)
        older=page.get_by_role('searchbox',name='Search earlier projects')
        older.fill('coffee ordering')
        expect(page.locator('.earlier-card:visible')).to_have_count(1)
        expect(page.get_by_role('link',name='Open Coffee Ordering live demo')).to_be_visible()
        expect(page.locator('#earlier-shown')).to_have_text('1 of 9 earlier projects')
        assert 'earlier=coffee+ordering' in page.url
        page.reload()
        expect(page.get_by_role('searchbox',name='Search earlier projects')).to_have_value('coffee ordering')
        expect(page.locator('.earlier-card:visible')).to_have_count(1)
        older.fill('not a real entry')
        expect(page.locator('#earlier-empty')).to_be_visible()
        page.get_by_role('button',name='Clear earlier search').click()
        expect(page.locator('.earlier-card:visible')).to_have_count(9)
        expect(older).to_be_focused()
        assert 'earlier=' not in page.url
        page.get_by_role('button',name='Can a model be trusted?',exact=False).focus()
        page.keyboard.press('Enter')
        expect(page.locator('.project')).to_have_count(4)
        assert 'category=Applied+ML' in page.url
        assert page.evaluate('document.activeElement.id')=='projects'
        page.reload()
        expect(page.locator('.project')).to_have_count(4)
        page.get_by_role('button',name='All',exact=True).click()
        expect(page.locator('.project')).to_have_count(10)
        page.get_by_role('searchbox',name='Search featured projects').fill('lease renewal')
        expect(page.locator('.project')).to_have_count(1)
        assert '/commit/' in page.get_by_role('link',name='View QueueLab tested revision').get_attribute('href')
        page.get_by_role('searchbox',name='Search featured projects').fill('')
        page.get_by_role('button',name='Applied ML',exact=True).click()
        expect(page.locator('.project')).to_have_count(4)
        page.get_by_role('searchbox',name='Search featured projects').fill('queue')
        expect(page.get_by_text('No matching projects.')).to_be_visible()
        page.get_by_role('button',name='Clear filters').click()
        expect(page.locator('.project')).to_have_count(10)
        page.get_by_role('searchbox',name='Search featured projects').fill('queuelab')
        expect(page.locator('.project')).to_have_count(1)
        assert page.get_by_role('link',name='Open QueueLab live demo').get_attribute('href')=='https://bsse23-060.github.io/queuelab/'
        page.get_by_role('searchbox',name='Search featured projects').fill('')
        expect(page.locator('.project')).to_have_count(10)
        if os.getenv('CAPTURE')=='1':
            (root/'docs').mkdir(exist_ok=True)
            page.evaluate("document.activeElement.blur(); window.scrollTo(0,0)")
            page.screenshot(path=root/'docs'/'preview.png',full_page=False)
        page.set_viewport_size({'width':390,'height':844})
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
        assert page.locator('.filters button').first.bounding_box()['height']>=44
        page.set_viewport_size({'width':320,'height':680})
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
        assert not errors,errors
        assert not external,external
        fail=browser.new_page(viewport={'width':390,'height':844})
        fail.route('**/projects.json',lambda route:route.fulfill(status=503,body='unavailable'))
        fail.goto(url+'?category=Applied+ML&q=digit')
        expect(fail.get_by_text('Could not load the project catalogue. Your filters are preserved.')).to_be_visible()
        expect(fail.get_by_role('searchbox',name='Search featured projects')).to_be_disabled()
        expect(fail.locator('.project')).to_have_count(0)
        fail.unroute('**/projects.json')
        fail.get_by_role('button',name='Retry loading').click()
        expect(fail.get_by_role('searchbox',name='Search featured projects')).to_be_enabled()
        expect(fail.locator('.project')).to_have_count(1)
        assert fail.locator('.project h3').inner_text()=='GlyphLens'
        expect(fail.locator('#load-error')).to_be_hidden()
        expect(fail.get_by_role('searchbox',name='Search featured projects')).to_be_focused()
        expect(fail.get_by_role('searchbox',name='Search earlier projects')).to_be_enabled()
        browser.close()
finally:server.shutdown()
print('Browser: ten cards, category filtering, search, clear filters, verified link and mobile width passed.')