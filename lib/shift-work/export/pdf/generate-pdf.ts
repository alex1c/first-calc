/**
 * Client-side PDF generation via pdf-lib + fontkit (lazy-loaded).
 *
 * Font: self-hosted Noto Sans Regular (SIL OFL 1.1) under /fonts/.
 * No remote font fetches. Personal schedules never leave the browser.
 */

import type { CalendarDayProjection } from '@/lib/shift-work/domain'
import type { ShiftWorkExportModel } from '../model'
import type { PaperSize } from '../range'

export type PdfGenerateResult = {
	bytes: Uint8Array
	pageCount: number
	sourceUrl: string
	/** True when at least one Link annotation was registered. */
	hasClickableSourceLink: boolean
}

type PageSize = { width: number; height: number }

const PAGE_SIZES: Record<PaperSize, PageSize> = {
	a4: { width: 595.28, height: 841.89 },
	letter: { width: 612, height: 792 },
}

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const MONTH_NAMES = [
	'January',
	'February',
	'March',
	'April',
	'May',
	'June',
	'July',
	'August',
	'September',
	'October',
	'November',
	'December',
] as const

/** Website-aligned fills that remain distinguishable when printed monochrome. */
const COLOR = {
	black: { r: 0.1, g: 0.1, b: 0.1 },
	gray: { r: 0.35, g: 0.35, b: 0.35 },
	muted: { r: 0.55, g: 0.55, b: 0.55 },
	adjacent: { r: 0.94, g: 0.95, b: 0.96 },
	// sky-100 ≈ occupied work
	work: { r: 0.88, g: 0.95, b: 0.99 },
	// emerald-50 ≈ fully free
	free: { r: 0.93, g: 0.98, b: 0.95 },
	// amber-tinted carry-in cue (still soft)
	carry: { r: 0.93, g: 0.94, b: 0.97 },
	border: { r: 0.7, g: 0.74, b: 0.78 },
	link: { r: 0.05, g: 0.25, b: 0.55 },
}

function minutesToHoursLabel (minutes: number): string {
	const hours = minutes / 60
	return Number.isInteger(hours) ? String(hours) : hours.toFixed(2)
}

function monthTitle (year: number, month1to12: number): string {
	return `${MONTH_NAMES[month1to12 - 1]} ${year}`
}

/**
 * Load the self-hosted Noto Sans font via same-origin fetch only.
 * Avoids node:fs imports so this module stays client-bundle safe.
 * Unit tests stub fetch for /fonts/NotoSans-Regular.ttf.
 */
async function loadFontBytes (): Promise<ArrayBuffer> {
	const res = await fetch('/fonts/NotoSans-Regular.ttf')
	if (!res.ok) {
		throw new Error('Could not load self-hosted PDF font')
	}
	return res.arrayBuffer()
}

function chunkWeeks (
	cells: CalendarDayProjection[],
): CalendarDayProjection[][] {
	const weeks: CalendarDayProjection[][] = []
	for (let i = 0; i < cells.length; i += 7) {
		weeks.push(cells.slice(i, i + 7))
	}
	return weeks
}

function occupancyMark (cell: CalendarDayProjection): 'W' | 'F' | 'C' {
	if (cell.isOccupied) return cell.hasCarryIn && !cell.hasAssignmentStart ? 'C' : 'W'
	if (cell.hasCarryIn) return 'C'
	return 'F'
}

function cellFill (cell: CalendarDayProjection) {
	if (!cell.inCurrentMonth) return COLOR.adjacent
	const mark = occupancyMark(cell)
	if (mark === 'W') return COLOR.work
	if (mark === 'C') return COLOR.carry
	return COLOR.free
}

/**
 * Generate a downloadable PDF for the export model.
 * Registers genuine URI Link annotations for the public source URL.
 */
export async function generateShiftWorkPdf (
	model: ShiftWorkExportModel,
): Promise<PdfGenerateResult> {
	const pdfLib = await import('pdf-lib')
	const fontkitMod = await import('@pdf-lib/fontkit')
	const { PDFDocument, rgb, PDFString, PDFName } = pdfLib
	// pdf-lib does not re-export Fontkit from the package root; @pdf-lib/fontkit
	// matches the expected runtime shape (create()). Cast through unknown.
	const fontkitUnknown =
		(fontkitMod as { default?: unknown }).default ?? fontkitMod

	const pdfDoc = await PDFDocument.create()
	pdfDoc.registerFontkit(
		fontkitUnknown as Parameters<typeof pdfDoc.registerFontkit>[0],
	)

	const fontBytes = await loadFontBytes()
	const font = await pdfDoc.embedFont(fontBytes, { subset: true })

	const size = PAGE_SIZES[model.paperSize]
	const margin = 32
	const footerReserve = 36
	const black = rgb(COLOR.black.r, COLOR.black.g, COLOR.black.b)
	const gray = rgb(COLOR.gray.r, COLOR.gray.g, COLOR.gray.b)
	const muted = rgb(COLOR.muted.r, COLOR.muted.g, COLOR.muted.b)
	const linkBlue = rgb(COLOR.link.r, COLOR.link.g, COLOR.link.b)
	const border = rgb(COLOR.border.r, COLOR.border.g, COLOR.border.b)

	const monthNumber = model.bounds.month
	const title =
		model.bounds.kind === 'month' && typeof monthNumber === 'number'
			? `Shift Work Calendar — ${monthTitle(model.bounds.year, monthNumber)}`
			: `Shift Work Calendar — ${model.bounds.year}`

	type PdfPage = ReturnType<typeof pdfDoc.addPage>
	const pages: PdfPage[] = []

	const addPage = (): PdfPage => {
		const page = pdfDoc.addPage([size.width, size.height])
		pages.push(page)
		return page
	}

	const drawHeader = (page: PdfPage, startY: number): number => {
		let y = startY
		page.drawText('First Calc', {
			x: margin,
			y,
			size: 10,
			font,
			color: gray,
		})
		y -= 16
		page.drawText(title, { x: margin, y, size: 15, font, color: black })
		y -= 14
		page.drawText(model.scheduleName, {
			x: margin,
			y,
			size: 10,
			font,
			color: black,
		})
		y -= 12
		page.drawText(
			`Timezone ${model.timezone} · First day of cycle ${model.anchorDate} · offset ${model.cycleOffset}`,
			{ x: margin, y, size: 8, font, color: gray },
		)
		y -= 11
		page.drawText(`Period ${model.bounds.from} to ${model.bounds.to}`, {
			x: margin,
			y,
			size: 8,
			font,
			color: gray,
		})
		return y - 10
	}

	const drawStats = (
		page: PdfPage,
		startY: number,
		options: { compact: boolean },
	): number => {
		let y = startY
		const stats = model.statistics
		const fontSize = options.compact ? 7.5 : 9
		const lineGap = options.compact ? 10 : 12
		if (!options.compact) {
			page.drawText('Period summary', {
				x: margin,
				y,
				size: 11,
				font,
				color: black,
			})
			y -= 13
		}

		const left = [
			`Occupied work days: ${stats.occupiedCivilDates}`,
			`Fully free days: ${stats.fullyFreeCivilDates}`,
			`Assignments starting: ${stats.assignmentsStartingInRange}`,
		]
		const right = [
			`Nominal work hours: ${minutesToHoursLabel(stats.nominalWorkMinutes)}`,
			`Elapsed work hours: ${minutesToHoursLabel(stats.elapsedWorkMinutes)}`,
			`Clipped elapsed hours: ${minutesToHoursLabel(stats.clippedElapsedWorkMinutes)}`,
		]
		const colGap = 12
		const colWidth = (size.width - margin * 2 - colGap) / 2
		const rows = Math.max(left.length, right.length)
		for (let i = 0; i < rows; i += 1) {
			if (left[i]) {
				page.drawText(left[i]!, {
					x: margin,
					y,
					size: fontSize,
					font,
					color: black,
					maxWidth: colWidth,
				})
			}
			if (right[i]) {
				page.drawText(right[i]!, {
					x: margin + colWidth + colGap,
					y,
					size: fontSize,
					font,
					color: black,
					maxWidth: colWidth,
				})
			}
			y -= lineGap
		}

		page.drawText(model.legend.nominalNote, {
			x: margin,
			y,
			size: 7,
			font,
			color: muted,
			maxWidth: size.width - margin * 2,
		})
		y -= 9
		page.drawText(model.legend.elapsedNote, {
			x: margin,
			y,
			size: 7,
			font,
			color: muted,
			maxWidth: size.width - margin * 2,
		})
		y -= 10
		page.drawText('Legend: W = occupied work · F = fully free · C = carry-in', {
			x: margin,
			y,
			size: 7,
			font,
			color: gray,
		})
		return y - 8
	}

	/**
	 * Draw one month grid into a rectangle. Large mode fills monthly exports;
	 * mini mode packs the annual overview.
	 */
	const drawMonthGridInRect = (
		page: PdfPage,
		cells: CalendarDayProjection[],
		rect: { x: number; y: number; width: number; height: number },
		label: string,
		mode: 'large' | 'mini',
	) => {
		const titleSize = mode === 'large' ? 12 : 8
		const weekdaySize = mode === 'large' ? 8 : 5.5
		const daySize = mode === 'large' ? 11 : 6
		const markSize = mode === 'large' ? 8 : 5
		const pad = mode === 'large' ? 4 : 1.5

		let cursorY = rect.y + rect.height - titleSize
		page.drawText(label, {
			x: rect.x,
			y: cursorY,
			size: titleSize,
			font,
			color: black,
		})
		cursorY -= mode === 'large' ? 14 : 9

		const gridTop = cursorY
		const gridHeight = gridTop - rect.y
		const cellW = rect.width / 7
		const headerH = mode === 'large' ? 14 : 8
		const weeks = chunkWeeks(cells)
		const weekCount = Math.max(weeks.length, 1)
		const cellH = Math.max(
			(gridHeight - headerH) / weekCount,
			mode === 'large' ? 28 : 10,
		)

		for (let i = 0; i < 7; i += 1) {
			page.drawText(WEEKDAYS[i]!, {
				x: rect.x + i * cellW + pad,
				y: gridTop - weekdaySize,
				size: weekdaySize,
				font,
				color: gray,
			})
		}

		let rowY = gridTop - headerH - cellH
		for (const week of weeks) {
			for (let i = 0; i < week.length; i += 1) {
				const cell = week[i]!
				const x = rect.x + i * cellW
				const fill = cellFill(cell)
				page.drawRectangle({
					x,
					y: rowY,
					width: cellW - 0.6,
					height: cellH - 0.6,
					borderColor: border,
					borderWidth: 0.4,
					color: rgb(fill.r, fill.g, fill.b),
				})
				const dayNum = Number(cell.date.slice(8, 10))
				const inMonth = cell.inCurrentMonth
				const mark = occupancyMark(cell)
				page.drawText(String(dayNum), {
					x: x + pad,
					y: rowY + cellH - daySize - pad,
					size: daySize,
					font,
					color: inMonth ? black : muted,
				})
				if (inMonth) {
					page.drawText(mark, {
						x: x + pad,
						y: rowY + pad + (mode === 'large' ? 2 : 0),
						size: markSize,
						font,
						color: gray,
					})
				}
			}
			rowY -= cellH
		}
	}

	if (
		model.bounds.kind === 'month' &&
		typeof monthNumber === 'number' &&
		model.monthCells.length > 0
	) {
		const page = addPage()
		let y = drawHeader(page, size.height - margin)
		y = drawStats(page, y, { compact: false })
		const gridBottom = footerReserve + 8
		drawMonthGridInRect(
			page,
			model.monthCells,
			{
				x: margin,
				y: gridBottom,
				width: size.width - margin * 2,
				height: y - gridBottom,
			},
			monthTitle(model.bounds.year, monthNumber),
			'large',
		)
	} else if (model.bounds.kind === 'year' && model.yearMonths.length > 0) {
		/**
		 * Prefer a single-page 4×3 annual overview. Letter gets the same
		 * packing; only fall back to two balanced pages when the usable
		 * height would make mini cells unreadable (< ~11pt).
		 */
		const page = addPage()
		let y = drawHeader(page, size.height - margin)
		y = drawStats(page, y, { compact: true })

		const usableTop = y
		const usableBottom = footerReserve + 6
		const usableHeight = usableTop - usableBottom
		const cols = 3
		const rows = 4
		const gapX = 8
		const gapY = 6
		const cellBlockH = (usableHeight - gapY * (rows - 1)) / rows
		const useTwoPages = cellBlockH < 88

		const drawYearPages = (pageCountTarget: 1 | 2) => {
			const monthsPerPage = pageCountTarget === 1 ? 12 : 6
			const pageRows = pageCountTarget === 1 ? 4 : 2
			for (let pageIndex = 0; pageIndex < pageCountTarget; pageIndex += 1) {
				const target =
					pageIndex === 0 ? page : addPage()
				let top = usableTop
				if (pageIndex > 0) {
					top = drawHeader(target, size.height - margin)
					top = drawStats(target, top, { compact: true })
				}
				const bottom = usableBottom
				const height = top - bottom
				const blockH = (height - gapY * (pageRows - 1)) / pageRows
				const blockW =
					(size.width - margin * 2 - gapX * (cols - 1)) / cols
				const startMonth = pageIndex * monthsPerPage
				for (let i = 0; i < monthsPerPage; i += 1) {
					const monthIndex = startMonth + i
					if (monthIndex >= 12) break
					const row = Math.floor(i / cols)
					const col = i % cols
					const x = margin + col * (blockW + gapX)
					const blockTop = top - row * (blockH + gapY)
					drawMonthGridInRect(
						target,
						model.yearMonths[monthIndex]!,
						{
							x,
							y: blockTop - blockH,
							width: blockW,
							height: blockH,
						},
						monthTitle(model.bounds.year, monthIndex + 1),
						'mini',
					)
				}
			}
		}

		drawYearPages(useTwoPages ? 2 : 1)
	} else {
		const page = addPage()
		let y = drawHeader(page, size.height - margin)
		drawStats(page, y, { compact: false })
	}

	let hasClickableSourceLink = false
	const linkY = 22
	const label = 'Source: '
	for (const p of pdfDoc.getPages()) {
		p.drawText(label, {
			x: margin,
			y: linkY,
			size: 8,
			font,
			color: gray,
		})
		const labelWidth = font.widthOfTextAtSize(label, 8)
		p.drawText(model.sourceUrl, {
			x: margin + labelWidth,
			y: linkY,
			size: 8,
			font,
			color: linkBlue,
		})
		const urlWidth = font.widthOfTextAtSize(model.sourceUrl, 8)
		const annot = pdfDoc.context.register(
			pdfDoc.context.obj({
				Type: PDFName.of('Annot'),
				Subtype: PDFName.of('Link'),
				Rect: [
					margin + labelWidth,
					linkY - 2,
					margin + labelWidth + Math.max(urlWidth, 40),
					linkY + 10,
				],
				Border: [0, 0, 0],
				C: [0.05, 0.25, 0.55],
				A: {
					Type: PDFName.of('Action'),
					S: PDFName.of('URI'),
					URI: PDFString.of(model.sourceUrl),
				},
			}),
		)
		p.node.addAnnot(annot)
		hasClickableSourceLink = true
	}

	// Keep annotations inspectable in tests (no object-stream compression).
	const bytes = await pdfDoc.save({ useObjectStreams: false })
	return {
		bytes,
		pageCount: pdfDoc.getPageCount(),
		sourceUrl: model.sourceUrl,
		hasClickableSourceLink,
	}
}

/** Count Link annotations inside raw PDF bytes (acceptance evidence). */
export function countPdfLinkAnnotations (pdfBytes: Uint8Array): number {
	const text = Buffer.from(pdfBytes).toString('latin1')
	const subtypeLinks = text.match(/\/Subtype\s*\/Link/g)
	const uriActions = text.match(/\/S\s*\/URI/g)
	return Math.min(subtypeLinks?.length || 0, uriActions?.length || 0)
}

export async function downloadPdfBytes (
	bytes: Uint8Array,
	filename = 'first-calc-shift-work.pdf',
): Promise<void> {
	if (typeof window === 'undefined') return
	const blob = new Blob([bytes.buffer.slice(
		bytes.byteOffset,
		bytes.byteOffset + bytes.byteLength,
	) as ArrayBuffer], { type: 'application/pdf' })
	const url = URL.createObjectURL(blob)
	const a = window.document.createElement('a')
	a.href = url
	a.download = filename
	a.rel = 'noopener'
	window.document.body.appendChild(a)
	a.click()
	a.remove()
	URL.revokeObjectURL(url)
}
