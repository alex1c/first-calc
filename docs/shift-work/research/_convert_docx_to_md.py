# One-off Phase 3D.2 converter: DOCX Deep Research -> faithful Markdown.
# Not part of the application runtime.

from __future__ import annotations

import re
from pathlib import Path

from docx import Document
from docx.oxml.ns import qn

SRC = Path(__file__).with_name(
	'international-shift-work-tools-deep-research-2026-11-28.docx'
)
OUT = Path(__file__).with_name(
	'international-shift-work-tools-deep-research-2026-11-28.md'
)


def escape_md_cell(text: str) -> str:
	return text.replace('|', '\\|').replace('\n', '<br>')


def extract_hyperlinks(paragraph):
	links = []
	for hyper in paragraph._p.findall('.//' + qn('w:hyperlink')):
		r_id = hyper.get(qn('r:id'))
		texts = [n.text or '' for n in hyper.findall('.//' + qn('w:t'))]
		display = ''.join(texts)
		url = None
		if r_id is not None:
			try:
				url = paragraph.part.rels[r_id].target_ref
			except Exception:
				url = None
		if display:
			links.append((display, url))
	return links


def runs_to_md(paragraph) -> str:
	parts = []
	for run in paragraph.runs:
		text = run.text
		if not text:
			continue
		t = text
		if run.bold and run.italic:
			t = f'***{t}***'
		elif run.bold:
			t = f'**{t}**'
		elif run.italic:
			t = f'*{t}*'
		parts.append(t)
	joined = ''.join(parts)
	if not joined.strip() and paragraph.text:
		return paragraph.text
	return joined if joined else paragraph.text


def paragraph_to_md(paragraph) -> str:
	style = paragraph.style.name if paragraph.style else 'Normal'
	raw = paragraph.text
	text = runs_to_md(paragraph)
	for display, url in extract_hyperlinks(paragraph):
		if url and display and display in text and f']({url})' not in text:
			text = text.replace(display, f'[{display}]({url})', 1)
		elif url and display and display not in text:
			text = f'{text} [{display}]({url})'.strip()
	# Strip private ChatGPT citation markers if present in the DOCX payload.
	text = re.sub(r'filecite[^]*', '', text)
	text = text.strip()
	if style == 'Heading 1':
		return f'# {text}' if text else ''
	if style == 'Heading 2':
		return f'## {text}' if text else ''
	if style == 'Heading 3':
		return f'### {text}' if text else ''
	if style == 'Heading 4':
		return f'#### {text}' if text else ''
	if style == 'Source Code':
		# Use indented fence language label without relying on shell escaping.
		fence = chr(96) * 3
		body = raw.rstrip('\n')
		return f'{fence}text\n{body}\n{fence}'
	if style == 'Block Text':
		lines = (text or '').split('\n') or ['']
		return '\n'.join('> ' + ln for ln in lines)
	return text


def table_to_md(table) -> str:
	rows = []
	for row in table.rows:
		cells = [
			escape_md_cell(cell.text.strip().replace('\r', ''))
			for cell in row.cells
		]
		rows.append(cells)
	if not rows:
		return ''
	ncol = max(len(r) for r in rows)
	for r in rows:
		while len(r) < ncol:
			r.append('')
	lines = [
		'| ' + ' | '.join(rows[0]) + ' |',
		'| ' + ' | '.join(['---'] * ncol) + ' |',
	]
	for r in rows[1:]:
		lines.append('| ' + ' | '.join(r) + ' |')
	return '\n'.join(lines)


def main() -> None:
	doc = Document(str(SRC))
	blocks: list[str] = []
	table_iter = iter(doc.tables)
	para_by_element = {p._p: p for p in doc.paragraphs}
	sources_started = False

	for child in doc.element.body.iterchildren():
		if child.tag == qn('w:p'):
			p = para_by_element.get(child)
			if p is None:
				continue
			plain = p.text.strip()
			# Bibliography begins with the first numbered source title block.
			if (
				not sources_started
				and 'Supershift Shift Work Calendar' in plain
				and 'Apps on Google Play' in plain
			):
				blocks.append('## Sources and references')
				sources_started = True
			md = paragraph_to_md(p)
			if md != '':
				blocks.append(md)
		elif child.tag == qn('w:tbl'):
			md = table_to_md(next(table_iter))
			if md:
				blocks.append(md)

	header = (
		'<!--\n'
		'Faithful Markdown conversion of the owner-provided Deep Research DOCX.\n'
		'Research date: 2026-11-28\n'
		'Original: docs/shift-work/research/'
		'international-shift-work-tools-deep-research-2026-11-28.docx\n'
		'Converter: python-docx body-order export (Phase 3D.2)\n'
		'Preserves full research text, tables, source URLs, limitations, '
		'and conclusions.\n'
		'-->\n\n'
	)
	OUT.write_text(header + '\n\n'.join(blocks) + '\n', encoding='utf-8')
	print(f'Wrote {OUT} ({OUT.stat().st_size} bytes)')
	print(f'Sources heading inserted: {sources_started}')


if __name__ == '__main__':
	main()
