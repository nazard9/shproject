"""Inline dist-html/assets/*.js and *.css into one self-contained solution-hub.html."""
import pathlib, re, sys
dist = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else 'dist-html')
html = (dist / 'index.html').read_text()

def css(m):
    return '<style>' + (dist / m.group(1).lstrip('/')).read_text() + '</style>'
def js(m):
    code = (dist / m.group(1).lstrip('/')).read_text().replace('</script', '<\\/script')
    return '<script type="module">' + code + '</script>'

html = re.sub(r'<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>', css, html)
html = re.sub(r'<script type="module"[^>]*src="([^"]+)"[^>]*></script>', js, html)
html = re.sub(r'<link rel="modulepreload"[^>]*>', '', html)
out = pathlib.Path('solution-hub.html')
out.write_text(html)
print(f'Wrote {out} ({out.stat().st_size // 1024} KB)')
