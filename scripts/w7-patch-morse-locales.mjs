/**
 * Phase W7 — patch Morse UI + SEO dictionaries for Koch / Farnsworth.
 * Run from repo root: node scripts/w7-patch-morse-locales.mjs
 */

import fs from 'node:fs'
import path from 'node:path'

const ROOT = path.resolve('D:/petProject/first-calc-shift-work')
const LOCALES = [
	'en',
	'ru',
	'de',
	'es',
	'fr',
	'pt-BR',
	'it',
	'pl',
	'tr',
	'id',
]

const UI = {
	en: {
		meta: {
			kochTitle: 'Koch Morse Trainer | First Calc',
			kochDescription:
				'Train Morse with the Koch method: progressive characters, configurable speed, and accuracy-based unlocks.',
			farnsworthTitle: 'Farnsworth Morse Trainer | First Calc',
			farnsworthDescription:
				'Practice Morse with independent character and effective WPM using ARRL PARIS Farnsworth spacing.',
		},
		hub: {
			openKoch: 'Open Koch trainer',
			openFarnsworth: 'Open Farnsworth trainer',
			kochBlurb:
				'Introduce characters gradually and unlock the next one after accurate recognition sessions.',
			farnsworthBlurb:
				'Keep fast character speed while stretching letter and word gaps for clearer listening.',
		},
		nav: {
			koch: 'Koch trainer',
			farnsworth: 'Farnsworth trainer',
		},
		audio: {
			characterWpm: 'Character speed',
			effectiveWpm: 'Effective speed',
			timingNoteFarnsworth:
				'Character elements keep character WPM. Letter and word gaps follow the ARRL PARIS Farnsworth formula so overall speed matches effective WPM.',
		},
		koch: {
			h1: 'Koch Morse Trainer',
			intro:
				'Start with two characters, listen, choose what you heard, and unlock the next character after a strong session. Progress stays on this device.',
			explain:
				'The Koch method keeps training speed fairly high and adds characters only after you can recognize the current set accurately.',
			order:
				'Latin follows the classic Koch order. Russian follows the mapped Morse sequence used by the verified trainer.',
			sessionNote:
				'Each session plays {count} characters from your unlocked set. Reach {percent}% accuracy to unlock the next character.',
			progressSaved: 'Koch progress is stored in this browser only.',
			progressLoading: 'Loading local Koch progress.',
			level: 'Level {current} of {total} characters',
			symbols: 'Unlocked characters: {symbols}',
			nextUnlock: 'Next unlock: {symbol}',
			ready: 'All characters in this alphabet are unlocked.',
			start: 'Start Koch session',
			questionProgress: 'Question {current} of {total}',
			replay: 'Replay',
			correct: 'Correct.',
			incorrect: 'Not quite. The character was {answer}.',
			next: 'Next',
			sessionComplete: 'Session complete',
			accuracy: 'Accuracy: {percent}%',
			promoted: 'New character unlocked: {symbol}',
			completed: 'You have unlocked the full Koch set for this alphabet.',
			keepPracticing:
				'Keep practicing. Unlock the next character at {percent}% or higher.',
			back: 'Back to Koch setup',
		},
		farnsworth: {
			h1: 'Farnsworth Morse Trainer',
			intro:
				'Set character speed and a slower effective speed. Gaps stretch with the ARRL PARIS formula while recognition practice stays local.',
			explain:
				'Farnsworth timing keeps dots and dashes at character WPM and places the extra time into letter and word spacing.',
			methodNote:
				'This tool uses the PARIS standard (31 character units and 19 spacing units) rather than a simple gap multiplier.',
			sessionLength: 'Session length',
			settingsSaved: 'Farnsworth settings are stored in this browser only.',
			settingsLoading: 'Loading local Farnsworth settings.',
			gapSummary:
				'At {characterWpm} / {effectiveWpm} WPM, letter gap is {letterGapMs} ms and word gap is {wordGapMs} ms.',
			start: 'Start Farnsworth practice',
			questionProgress: 'Question {current} of {total}',
			replay: 'Replay',
			correct: 'Correct.',
			incorrect: 'Not quite. The character was {answer}.',
			next: 'Next',
			sessionComplete: 'Practice complete',
			accuracy: 'Accuracy: {percent}%',
			back: 'Back to Farnsworth setup',
		},
	},
	ru: {
		meta: {
			kochTitle: 'Тренажёр Морзе по методу Коха | First Calc',
			kochDescription:
				'Тренируйте Морзе методом Коха: постепенное введение знаков, настраиваемая скорость и открытие по точности.',
			farnsworthTitle: 'Тренажёр Морзе Фарнсворта | First Calc',
			farnsworthDescription:
				'Тренируйте Морзе с независимыми скоростями знаков и эффективной WPM по формуле Фарнсворта ARRL PARIS.',
		},
		hub: {
			openKoch: 'Открыть тренажёр Коха',
			openFarnsworth: 'Открыть тренажёр Фарнсворта',
			kochBlurb:
				'Постепенно вводите знаки и открывайте следующий после точных сессий распознавания.',
			farnsworthBlurb:
				'Сохраняйте быстрые знаки и удлиняйте паузы между буквами и словами для более ясного слушания.',
		},
		nav: {
			koch: 'Метод Коха',
			farnsworth: 'Фарнсворт',
		},
		audio: {
			characterWpm: 'Скорость знаков',
			effectiveWpm: 'Эффективная скорость',
			timingNoteFarnsworth:
				'Элементы знаков идут на скорости знаков. Паузы между буквами и словами считаются по формуле Фарнсворта ARRL PARIS, чтобы общая скорость совпадала с эффективной WPM.',
		},
		koch: {
			h1: 'Тренажёр Морзе по методу Коха',
			intro:
				'Начните с двух знаков, слушайте, выбирайте услышанное и открывайте следующий знак после сильной сессии. Прогресс остаётся на этом устройстве.',
			explain:
				'Метод Коха держит достаточно высокую скорость тренировки и добавляет знаки только после точного распознавания текущего набора.',
			order:
				'Латиница следует классическому порядку Коха. Русский набор следует проверенной последовательности Морзе тренажёра.',
			sessionNote:
				'Каждая сессия проигрывает {count} знаков из открытого набора. Наберите {percent}% точности, чтобы открыть следующий знак.',
			progressSaved: 'Прогресс Коха хранится только в этом браузере.',
			progressLoading: 'Загрузка локального прогресса Коха.',
			level: 'Уровень {current} из {total} знаков',
			symbols: 'Открытые знаки: {symbols}',
			nextUnlock: 'Следующее открытие: {symbol}',
			ready: 'Все знаки этого алфавита уже открыты.',
			start: 'Начать сессию Коха',
			questionProgress: 'Вопрос {current} из {total}',
			replay: 'Повторить',
			correct: 'Верно.',
			incorrect: 'Не совсем. Знак был {answer}.',
			next: 'Далее',
			sessionComplete: 'Сессия завершена',
			accuracy: 'Точность: {percent}%',
			promoted: 'Открыт новый знак: {symbol}',
			completed: 'Вы открыли полный набор Коха для этого алфавита.',
			keepPracticing:
				'Продолжайте практику. Следующий знак откроется при {percent}% или выше.',
			back: 'К настройкам Коха',
		},
		farnsworth: {
			h1: 'Тренажёр Морзе Фарнсворта',
			intro:
				'Задайте скорость знаков и более медленную эффективную скорость. Паузы растягиваются по формуле ARRL PARIS, а практика распознавания остаётся локальной.',
			explain:
				'Тайминг Фарнсворта сохраняет точки и тире на скорости знаков и переносит лишнее время в паузы между буквами и словами.',
			methodNote:
				'Инструмент использует стандарт PARIS (31 единица знаков и 19 единиц пауз), а не простой множитель паузы.',
			sessionLength: 'Длина сессии',
			settingsSaved: 'Настройки Фарнсворта хранятся только в этом браузере.',
			settingsLoading: 'Загрузка локальных настроек Фарнсворта.',
			gapSummary:
				'При {characterWpm} / {effectiveWpm} WPM пауза буквы {letterGapMs} мс, пауза слова {wordGapMs} мс.',
			start: 'Начать практику Фарнсворта',
			questionProgress: 'Вопрос {current} из {total}',
			replay: 'Повторить',
			correct: 'Верно.',
			incorrect: 'Не совсем. Знак был {answer}.',
			next: 'Далее',
			sessionComplete: 'Практика завершена',
			accuracy: 'Точность: {percent}%',
			back: 'К настройкам Фарнсворта',
		},
	},
}

const SEO = {
	en: {
		koch: {
			title: 'Koch Morse Trainer | First Calc',
			description:
				'Train Morse with the Koch method: progressive character introduction, configurable speed, and accuracy-based unlocks.',
			definition:
				'The Koch Morse Trainer introduces International or Russian characters gradually. You listen at a usable speed, identify the heard character, and unlock the next character after accurate sessions.',
			sections: [
				{
					heading: 'Progressive character introduction',
					body: 'Training starts with two characters from the documented Koch order. New characters are added only after a full finite session meets the accuracy threshold.',
				},
				{
					heading: 'Recognition practice',
					body: 'Each session plays characters from the unlocked set. You choose the matching symbol, replay if needed, and see immediate feedback.',
				},
				{
					heading: 'Local progress',
					body: 'Unlocked character counts stay in this browser per alphabet. Answers are not placed in the URL or analytics.',
				},
			],
			faq: [
				{
					question: 'How does Koch progression work here?',
					answer:
						'A complete 20-question session at 90% accuracy or higher unlocks one new character. Incomplete sessions never promote.',
				},
				{
					question: 'Is the alphabet tied to page language?',
					answer:
						'No. Latin and Russian Morse remain independent of the interface language.',
				},
				{
					question: 'Where is Koch progress stored?',
					answer:
						'Progress stays in local browser storage on this device. It is not sent to the server.',
				},
			],
			relatedHeading: 'Related Morse tools',
			exampleHeading: 'Worked example',
			exampleBody:
				'A Latin Koch set may begin with K and M. After accurate recognition of that set, the next character in the documented order unlocks.',
			timingHeading: 'Timing used for Koch audio',
			timingBody:
				'Character elements use International ratios. Optional effective WPM redistributes letter and word gaps with the ARRL PARIS Farnsworth formula. At {wpm} WPM the unit is {unitMs} ms.',
			tablesHeading: 'Engine-backed reference tables',
		},
		farnsworth: {
			title: 'Farnsworth Morse Trainer | First Calc',
			description:
				'Practice Morse with independent character and effective WPM using ARRL PARIS Farnsworth spacing.',
			definition:
				'The Farnsworth Morse Trainer keeps character elements fast while stretching letter and word gaps so overall PARIS speed matches the chosen effective WPM.',
			sections: [
				{
					heading: 'Independent speed controls',
					body: 'Character WPM sets dots, dashes, and intra-character gaps. Effective WPM sets the overall listening pace by redistributing spacing time.',
				},
				{
					heading: 'ARRL PARIS timing',
					body: 'Extra time needed for a slower effective speed is placed into the 19 PARIS spacing units. This is not a simple characterWpm/effectiveWpm gap multiplier.',
				},
				{
					heading: 'Recognition practice',
					body: 'Listen to letters from the selected alphabet, choose the heard character, and review local session accuracy.',
				},
			],
			faq: [
				{
					question: 'Which Farnsworth formula is used?',
					answer:
						'ARRL PARIS redistribution: 31 character units keep character WPM; remaining time fills 19 spacing units to reach effective WPM.',
				},
				{
					question: 'Can effective WPM exceed character WPM?',
					answer:
						'No. Effective speed is clamped to character speed so gaps never shrink below standard International spacing.',
				},
				{
					question: 'Are answers uploaded?',
					answer:
						'No. Answers and settings stay in this browser.',
				},
			],
			relatedHeading: 'Related Morse tools',
			exampleHeading: 'Worked example',
			exampleBody:
				'At 18 character WPM and 12 effective WPM, dots and dashes stay at 18 WPM while letter and word gaps lengthen so the overall PARIS pace is 12 WPM.',
			timingHeading: 'Timing used for Farnsworth audio',
			timingBody:
				'Dot 1, dash 3, and intra-character gap 1 stay at character speed. Letter and word gaps follow PARIS Farnsworth spacing. At {wpm} WPM the character unit is {unitMs} ms.',
			tablesHeading: 'Engine-backed reference tables',
		},
	},
	ru: {
		koch: {
			title: 'Тренажёр Морзе по методу Коха | First Calc',
			description:
				'Тренируйте Морзе методом Коха: постепенное введение знаков, настраиваемая скорость и открытие по точности.',
			definition:
				'Тренажёр Коха постепенно вводит международные или русские знаки. Вы слушаете на рабочей скорости, выбираете услышанный знак и открываете следующий после точных сессий.',
			sections: [
				{
					heading: 'Постепенное введение знаков',
					body: 'Тренировка начинается с двух знаков документированного порядка Коха. Новые знаки добавляются только после полной конечной сессии с нужной точностью.',
				},
				{
					heading: 'Практика распознавания',
					body: 'Каждая сессия проигрывает знаки из открытого набора. Вы выбираете символ, можете повторить звук и сразу видите результат.',
				},
				{
					heading: 'Локальный прогресс',
					body: 'Число открытых знаков хранится в этом браузере отдельно для каждого алфавита. Ответы не попадают в URL и аналитику.',
				},
			],
			faq: [
				{
					question: 'Как работает прогресс Коха?',
					answer:
						'Полная сессия из 20 вопросов с точностью 90% или выше открывает один новый знак. Незавершённые сессии не повышают уровень.',
				},
				{
					question: 'Связан ли алфавит с языком страницы?',
					answer:
						'Нет. Латинский и русский Морзе независимы от языка интерфейса.',
				},
				{
					question: 'Где хранится прогресс Коха?',
					answer:
						'Прогресс остаётся в локальном хранилище браузера на этом устройстве и не отправляется на сервер.',
				},
			],
			relatedHeading: 'Связанные инструменты Морзе',
			exampleHeading: 'Пример',
			exampleBody:
				'Латинский набор Коха может начинаться с K и M. После точного распознавания этого набора открывается следующий знак документированного порядка.',
			timingHeading: 'Тайминг звука Коха',
			timingBody:
				'Элементы знаков используют международные соотношения. Опциональная эффективная WPM перераспределяет паузы по формуле Фарнсворта ARRL PARIS. При {wpm} WPM единица равна {unitMs} мс.',
			tablesHeading: 'Справочные таблицы движка',
		},
		farnsworth: {
			title: 'Тренажёр Морзе Фарнсворта | First Calc',
			description:
				'Тренируйте Морзе с независимыми скоростями знаков и эффективной WPM по формуле Фарнсворта ARRL PARIS.',
			definition:
				'Тренажёр Фарнсворта сохраняет быстрые элементы знаков и удлиняет паузы между буквами и словами, чтобы общая скорость PARIS совпадала с выбранной эффективной WPM.',
			sections: [
				{
					heading: 'Независимые скорости',
					body: 'Скорость знаков задаёт точки, тире и внутризнаковые паузы. Эффективная WPM задаёт общий темп слушания за счёт перераспределения времени пауз.',
				},
				{
					heading: 'Тайминг ARRL PARIS',
					body: 'Лишнее время для более медленной эффективной скорости помещается в 19 единиц пауз PARIS. Это не простой множитель characterWpm/effectiveWpm.',
				},
				{
					heading: 'Практика распознавания',
					body: 'Слушайте буквы выбранного алфавита, выбирайте услышанный знак и смотрите локальную точность сессии.',
				},
			],
			faq: [
				{
					question: 'Какая формула Фарнсворта используется?',
					answer:
						'Перераспределение ARRL PARIS: 31 единица знаков сохраняет скорость знаков; оставшееся время заполняет 19 единиц пауз до эффективной WPM.',
				},
				{
					question: 'Может ли эффективная WPM быть выше скорости знаков?',
					answer:
						'Нет. Эффективная скорость ограничена скоростью знаков, поэтому паузы не становятся короче стандартных международных.',
				},
				{
					question: 'Отправляются ли ответы?',
					answer: 'Нет. Ответы и настройки остаются в этом браузере.',
				},
			],
			relatedHeading: 'Связанные инструменты Морзе',
			exampleHeading: 'Пример',
			exampleBody:
				'При 18 WPM знаков и 12 эффективных WPM точки и тире остаются на 18 WPM, а паузы букв и слов удлиняются так, чтобы общий темп PARIS был 12 WPM.',
			timingHeading: 'Тайминг звука Фарнсворта',
			timingBody:
				'Точка 1, тире 3 и внутризнаковая пауза 1 остаются на скорости знаков. Паузы букв и слов следуют Фарнсворту PARIS. При {wpm} WPM единица знака равна {unitMs} мс.',
			tablesHeading: 'Справочные таблицы движка',
		},
	},
}

/** Machine-assisted translations for remaining locales (genuine, not English masquerade). */
const EXTRA_UI = {
	de: {
		meta: {
			kochTitle: 'Koch-Morse-Trainer | First Calc',
			kochDescription:
				'Morse mit der Koch-Methode trainieren: schrittweise Zeichen, einstellbare Geschwindigkeit und Freischaltung nach Genauigkeit.',
			farnsworthTitle: 'Farnsworth-Morse-Trainer | First Calc',
			farnsworthDescription:
				'Morse mit unabhängiger Zeichen- und effektiver WPM nach ARRL-PARIS-Farnsworth üben.',
		},
		hub: {
			openKoch: 'Koch-Trainer öffnen',
			openFarnsworth: 'Farnsworth-Trainer öffnen',
			kochBlurb:
				'Zeichen schrittweise einführen und das nächste nach genauen Erkennungssitzungen freischalten.',
			farnsworthBlurb:
				'Schnelle Zeichengeschwindigkeit behalten und Buchstaben- sowie Wortpausen für klareres Hören strecken.',
		},
		nav: { koch: 'Koch-Trainer', farnsworth: 'Farnsworth-Trainer' },
		audio: {
			characterWpm: 'Zeichengeschwindigkeit',
			effectiveWpm: 'Effektive Geschwindigkeit',
			timingNoteFarnsworth:
				'Zeichenelemente behalten die Zeichen-WPM. Buchstaben- und Wortpausen folgen der ARRL-PARIS-Farnsworth-Formel, damit die Gesamtgeschwindigkeit der effektiven WPM entspricht.',
		},
		koch: {
			h1: 'Koch-Morse-Trainer',
			intro:
				'Beginnen Sie mit zwei Zeichen, hören Sie zu, wählen Sie das Gehörte und schalten Sie nach einer starken Sitzung das nächste Zeichen frei. Der Fortschritt bleibt auf diesem Gerät.',
			explain:
				'Die Koch-Methode hält das Trainingstempo relativ hoch und fügt Zeichen erst hinzu, wenn der aktuelle Satz genau erkannt wird.',
			order:
				'Latein folgt der klassischen Koch-Reihenfolge. Russisch folgt der geprüften Morse-Sequenz des Trainers.',
			sessionNote:
				'Jede Sitzung spielt {count} Zeichen aus Ihrem freigeschalteten Satz. Erreichen Sie {percent}% Genauigkeit, um das nächste Zeichen freizuschalten.',
			progressSaved: 'Koch-Fortschritt wird nur in diesem Browser gespeichert.',
			progressLoading: 'Lokaler Koch-Fortschritt wird geladen.',
			level: 'Stufe {current} von {total} Zeichen',
			symbols: 'Freigeschaltete Zeichen: {symbols}',
			nextUnlock: 'Nächste Freischaltung: {symbol}',
			ready: 'Alle Zeichen dieses Alphabets sind freigeschaltet.',
			start: 'Koch-Sitzung starten',
			questionProgress: 'Frage {current} von {total}',
			replay: 'Wiederholen',
			correct: 'Richtig.',
			incorrect: 'Nicht ganz. Das Zeichen war {answer}.',
			next: 'Weiter',
			sessionComplete: 'Sitzung abgeschlossen',
			accuracy: 'Genauigkeit: {percent}%',
			promoted: 'Neues Zeichen freigeschaltet: {symbol}',
			completed: 'Sie haben den vollständigen Koch-Satz für dieses Alphabet freigeschaltet.',
			keepPracticing:
				'Weiter üben. Das nächste Zeichen wird ab {percent}% freigeschaltet.',
			back: 'Zurück zur Koch-Einrichtung',
		},
		farnsworth: {
			h1: 'Farnsworth-Morse-Trainer',
			intro:
				'Stellen Sie Zeichengeschwindigkeit und eine langsamere effektive Geschwindigkeit ein. Pausen folgen der ARRL-PARIS-Formel; die Erkennungspraxis bleibt lokal.',
			explain:
				'Farnsworth-Timing behält Punkte und Striche bei Zeichen-WPM und legt die Extrazeit in Buchstaben- und Wortabstände.',
			methodNote:
				'Dieses Werkzeug nutzt den PARIS-Standard (31 Zeicheneinheiten und 19 Abstandseinheiten), nicht einen einfachen Abstandsmultiplikator.',
			sessionLength: 'Sitzungslänge',
			settingsSaved: 'Farnsworth-Einstellungen werden nur in diesem Browser gespeichert.',
			settingsLoading: 'Lokale Farnsworth-Einstellungen werden geladen.',
			gapSummary:
				'Bei {characterWpm} / {effectiveWpm} WPM beträgt der Buchstabenabstand {letterGapMs} ms und der Wortabstand {wordGapMs} ms.',
			start: 'Farnsworth-Übung starten',
			questionProgress: 'Frage {current} von {total}',
			replay: 'Wiederholen',
			correct: 'Richtig.',
			incorrect: 'Nicht ganz. Das Zeichen war {answer}.',
			next: 'Weiter',
			sessionComplete: 'Übung abgeschlossen',
			accuracy: 'Genauigkeit: {percent}%',
			back: 'Zurück zur Farnsworth-Einrichtung',
		},
	},
}

function deepMerge (target, patch) {
	for (const [key, value] of Object.entries(patch)) {
		if (
			value &&
			typeof value === 'object' &&
			!Array.isArray(value) &&
			target[key] &&
			typeof target[key] === 'object' &&
			!Array.isArray(target[key])
		) {
			deepMerge(target[key], value)
		} else {
			target[key] = value
		}
	}
	return target
}

function translateFromEnglish (locale) {
	if (locale === 'en' || locale === 'ru' || locale === 'de') return null
	// Remaining locales: load from curated bundle below
	return EXTRA_BUNDLE[locale] ?? null
}

const EXTRA_BUNDLE = {
	es: buildRomance('es'),
	fr: buildRomance('fr'),
	'pt-BR': buildRomance('pt-BR'),
	it: buildRomance('it'),
	pl: buildSlavic('pl'),
	tr: buildTurkic('tr'),
	id: buildMalay('id'),
}

function buildRomance (locale) {
	const map = {
		es: {
			kochTitle: 'Entrenador Morse Koch | First Calc',
			kochDescription:
				'Entrene Morse con el método Koch: introducción progresiva, velocidad configurable y desbloqueo por precisión.',
			farnsworthTitle: 'Entrenador Morse Farnsworth | First Calc',
			farnsworthDescription:
				'Practique Morse con WPM de carácter y efectiva independientes según el espaciado Farnsworth ARRL PARIS.',
			openKoch: 'Abrir entrenador Koch',
			openFarnsworth: 'Abrir entrenador Farnsworth',
			kochBlurb:
				'Introduzca caracteres gradualmente y desbloquee el siguiente tras sesiones precisas de reconocimiento.',
			farnsworthBlurb:
				'Mantenga una velocidad de carácter rápida y alargue las pausas entre letras y palabras para escuchar con más claridad.',
			kochNav: 'Entrenador Koch',
			farnsworthNav: 'Entrenador Farnsworth',
			characterWpm: 'Velocidad de carácter',
			effectiveWpm: 'Velocidad efectiva',
			timingNoteFarnsworth:
				'Los elementos del carácter mantienen la WPM de carácter. Las pausas de letra y palabra siguen la fórmula Farnsworth ARRL PARIS para que la velocidad global coincida con la WPM efectiva.',
			h1Koch: 'Entrenador Morse Koch',
			introKoch:
				'Empiece con dos caracteres, escuche, elija lo oído y desbloquee el siguiente tras una sesión sólida. El progreso permanece en este dispositivo.',
			explainKoch:
				'El método Koch mantiene una velocidad de entrenamiento bastante alta y añade caracteres solo cuando reconoce con precisión el conjunto actual.',
			orderKoch:
				'El latín sigue el orden clásico de Koch. El ruso sigue la secuencia Morse verificada del entrenador.',
			sessionNoteKoch:
				'Cada sesión reproduce {count} caracteres del conjunto desbloqueado. Alcance {percent}% de precisión para desbloquear el siguiente.',
			progressSaved: 'El progreso Koch se guarda solo en este navegador.',
			progressLoading: 'Cargando el progreso Koch local.',
			level: 'Nivel {current} de {total} caracteres',
			symbols: 'Caracteres desbloqueados: {symbols}',
			nextUnlock: 'Próximo desbloqueo: {symbol}',
			ready: 'Todos los caracteres de este alfabeto están desbloqueados.',
			startKoch: 'Iniciar sesión Koch',
			questionProgress: 'Pregunta {current} de {total}',
			replay: 'Repetir',
			correct: 'Correcto.',
			incorrect: 'No del todo. El carácter era {answer}.',
			next: 'Siguiente',
			sessionComplete: 'Sesión completa',
			accuracy: 'Precisión: {percent}%',
			promoted: 'Nuevo carácter desbloqueado: {symbol}',
			completed: 'Ha desbloqueado el conjunto Koch completo de este alfabeto.',
			keepPracticing:
				'Siga practicando. Desbloquee el siguiente carácter con {percent}% o más.',
			backKoch: 'Volver a la configuración Koch',
			h1Farn: 'Entrenador Morse Farnsworth',
			introFarn:
				'Elija la velocidad de carácter y una velocidad efectiva más lenta. Las pausas siguen la fórmula ARRL PARIS y la práctica permanece local.',
			explainFarn:
				'El temporizado Farnsworth mantiene puntos y rayas a la WPM de carácter y coloca el tiempo extra en las pausas entre letras y palabras.',
			methodNote:
				'Esta herramienta usa el estándar PARIS (31 unidades de carácter y 19 de espaciado), no un simple multiplicador de pausa.',
			sessionLength: 'Longitud de la sesión',
			settingsSaved: 'Los ajustes Farnsworth se guardan solo en este navegador.',
			settingsLoading: 'Cargando los ajustes Farnsworth locales.',
			gapSummary:
				'A {characterWpm} / {effectiveWpm} WPM, la pausa de letra es {letterGapMs} ms y la de palabra {wordGapMs} ms.',
			startFarn: 'Iniciar práctica Farnsworth',
			sessionCompleteFarn: 'Práctica completa',
			backFarn: 'Volver a la configuración Farnsworth',
		},
		fr: {
			kochTitle: 'Entraîneur Morse Koch | First Calc',
			kochDescription:
				'Entraînez-vous au Morse avec la méthode Koch : introduction progressive, vitesse réglable et déblocage selon la précision.',
			farnsworthTitle: 'Entraîneur Morse Farnsworth | First Calc',
			farnsworthDescription:
				'Entraînez-vous au Morse avec des WPM caractère et effectif indépendants selon l’espacement Farnsworth ARRL PARIS.',
			openKoch: 'Ouvrir l’entraîneur Koch',
			openFarnsworth: 'Ouvrir l’entraîneur Farnsworth',
			kochBlurb:
				'Introduisez les caractères progressivement et débloquez le suivant après des séances de reconnaissance précises.',
			farnsworthBlurb:
				'Gardez une vitesse de caractère rapide et allongez les pauses entre lettres et mots pour une écoute plus claire.',
			kochNav: 'Entraîneur Koch',
			farnsworthNav: 'Entraîneur Farnsworth',
			characterWpm: 'Vitesse de caractère',
			effectiveWpm: 'Vitesse effective',
			timingNoteFarnsworth:
				'Les éléments de caractère gardent la WPM de caractère. Les pauses lettre et mot suivent la formule Farnsworth ARRL PARIS pour que la vitesse globale corresponde à la WPM effective.',
			h1Koch: 'Entraîneur Morse Koch',
			introKoch:
				'Commencez avec deux caractères, écoutez, choisissez ce que vous avez entendu et débloquez le suivant après une bonne séance. La progression reste sur cet appareil.',
			explainKoch:
				'La méthode Koch garde une vitesse d’entraînement assez élevée et n’ajoute des caractères qu’après une reconnaissance précise du jeu actuel.',
			orderKoch:
				'Le latin suit l’ordre Koch classique. Le russe suit la séquence Morse vérifiée de l’entraîneur.',
			sessionNoteKoch:
				'Chaque séance joue {count} caractères du jeu débloqué. Atteignez {percent}% de précision pour débloquer le suivant.',
			progressSaved: 'La progression Koch est stockée uniquement dans ce navigateur.',
			progressLoading: 'Chargement de la progression Koch locale.',
			level: 'Niveau {current} sur {total} caractères',
			symbols: 'Caractères débloqués : {symbols}',
			nextUnlock: 'Prochain déblocage : {symbol}',
			ready: 'Tous les caractères de cet alphabet sont débloqués.',
			startKoch: 'Démarrer la séance Koch',
			questionProgress: 'Question {current} sur {total}',
			replay: 'Rejouer',
			correct: 'Correct.',
			incorrect: 'Pas tout à fait. Le caractère était {answer}.',
			next: 'Suivant',
			sessionComplete: 'Séance terminée',
			accuracy: 'Précision : {percent}%',
			promoted: 'Nouveau caractère débloqué : {symbol}',
			completed: 'Vous avez débloqué le jeu Koch complet pour cet alphabet.',
			keepPracticing:
				'Continuez à vous entraîner. Débloquez le suivant à {percent}% ou plus.',
			backKoch: 'Retour aux réglages Koch',
			h1Farn: 'Entraîneur Morse Farnsworth',
			introFarn:
				'Réglez la vitesse de caractère et une vitesse effective plus lente. Les pauses suivent la formule ARRL PARIS ; la pratique reste locale.',
			explainFarn:
				'Le timing Farnsworth garde points et traits à la WPM de caractère et place le temps supplémentaire dans les pauses entre lettres et mots.',
			methodNote:
				'Cet outil utilise la norme PARIS (31 unités de caractère et 19 d’espacement), pas un simple multiplicateur de pause.',
			sessionLength: 'Longueur de séance',
			settingsSaved: 'Les réglages Farnsworth sont stockés uniquement dans ce navigateur.',
			settingsLoading: 'Chargement des réglages Farnsworth locaux.',
			gapSummary:
				'À {characterWpm} / {effectiveWpm} WPM, la pause lettre est de {letterGapMs} ms et la pause mot de {wordGapMs} ms.',
			startFarn: 'Démarrer la pratique Farnsworth',
			sessionCompleteFarn: 'Pratique terminée',
			backFarn: 'Retour aux réglages Farnsworth',
		},
		'pt-BR': {
			kochTitle: 'Treinador Morse Koch | First Calc',
			kochDescription:
				'Treine Morse com o método Koch: introdução progressiva, velocidade configurável e liberação por precisão.',
			farnsworthTitle: 'Treinador Morse Farnsworth | First Calc',
			farnsworthDescription:
				'Pratique Morse com WPM de caractere e efetiva independentes no espaçamento Farnsworth ARRL PARIS.',
			openKoch: 'Abrir treinador Koch',
			openFarnsworth: 'Abrir treinador Farnsworth',
			kochBlurb:
				'Introduza caracteres gradualmente e libere o próximo após sessões precisas de reconhecimento.',
			farnsworthBlurb:
				'Mantenha velocidade rápida do caractere e alongue as pausas entre letras e palavras para ouvir com mais clareza.',
			kochNav: 'Treinador Koch',
			farnsworthNav: 'Treinador Farnsworth',
			characterWpm: 'Velocidade do caractere',
			effectiveWpm: 'Velocidade efetiva',
			timingNoteFarnsworth:
				'Os elementos do caractere mantêm a WPM do caractere. As pausas de letra e palavra seguem a fórmula Farnsworth ARRL PARIS para que a velocidade geral coincida com a WPM efetiva.',
			h1Koch: 'Treinador Morse Koch',
			introKoch:
				'Comece com dois caracteres, ouça, escolha o que ouviu e libere o próximo após uma sessão sólida. O progresso fica neste dispositivo.',
			explainKoch:
				'O método Koch mantém a velocidade de treino relativamente alta e só adiciona caracteres após reconhecer com precisão o conjunto atual.',
			orderKoch:
				'O latim segue a ordem clássica de Koch. O russo segue a sequência Morse verificada do treinador.',
			sessionNoteKoch:
				'Cada sessão toca {count} caracteres do conjunto liberado. Alcance {percent}% de precisão para liberar o próximo.',
			progressSaved: 'O progresso Koch é armazenado apenas neste navegador.',
			progressLoading: 'Carregando o progresso Koch local.',
			level: 'Nível {current} de {total} caracteres',
			symbols: 'Caracteres liberados: {symbols}',
			nextUnlock: 'Próxima liberação: {symbol}',
			ready: 'Todos os caracteres deste alfabeto estão liberados.',
			startKoch: 'Iniciar sessão Koch',
			questionProgress: 'Pergunta {current} de {total}',
			replay: 'Repetir',
			correct: 'Correto.',
			incorrect: 'Quase. O caractere era {answer}.',
			next: 'Próximo',
			sessionComplete: 'Sessão concluída',
			accuracy: 'Precisão: {percent}%',
			promoted: 'Novo caractere liberado: {symbol}',
			completed: 'Você liberou o conjunto Koch completo deste alfabeto.',
			keepPracticing:
				'Continue praticando. Liberte o próximo caractere com {percent}% ou mais.',
			backKoch: 'Voltar à configuração Koch',
			h1Farn: 'Treinador Morse Farnsworth',
			introFarn:
				'Defina a velocidade do caractere e uma velocidade efetiva mais lenta. As pausas seguem a fórmula ARRL PARIS; a prática permanece local.',
			explainFarn:
				'O timing Farnsworth mantém pontos e traços na WPM do caractere e coloca o tempo extra nas pausas entre letras e palavras.',
			methodNote:
				'Esta ferramenta usa o padrão PARIS (31 unidades de caractere e 19 de espaçamento), não um simples multiplicador de pausa.',
			sessionLength: 'Comprimento da sessão',
			settingsSaved: 'As configurações Farnsworth são armazenadas apenas neste navegador.',
			settingsLoading: 'Carregando as configurações Farnsworth locais.',
			gapSummary:
				'Em {characterWpm} / {effectiveWpm} WPM, a pausa de letra é {letterGapMs} ms e a de palavra {wordGapMs} ms.',
			startFarn: 'Iniciar prática Farnsworth',
			sessionCompleteFarn: 'Prática concluída',
			backFarn: 'Voltar à configuração Farnsworth',
		},
		it: {
			kochTitle: 'Allenatore Morse Koch | First Calc',
			kochDescription:
				'Allenati al Morse con il metodo Koch: introduzione progressiva, velocità configurabile e sblocco per accuratezza.',
			farnsworthTitle: 'Allenatore Morse Farnsworth | First Calc',
			farnsworthDescription:
				'Esercitati al Morse con WPM di carattere ed effettivo indipendenti secondo lo spacing Farnsworth ARRL PARIS.',
			openKoch: 'Apri allenatore Koch',
			openFarnsworth: 'Apri allenatore Farnsworth',
			kochBlurb:
				'Introduci i caratteri gradualmente e sblocca il successivo dopo sessioni di riconoscimento accurate.',
			farnsworthBlurb:
				'Mantieni una velocità di carattere elevata e allunga le pause tra lettere e parole per ascoltare meglio.',
			kochNav: 'Allenatore Koch',
			farnsworthNav: 'Allenatore Farnsworth',
			characterWpm: 'Velocità del carattere',
			effectiveWpm: 'Velocità effettiva',
			timingNoteFarnsworth:
				'Gli elementi del carattere mantengono la WPM di carattere. Le pause di lettera e parola seguono la formula Farnsworth ARRL PARIS così la velocità complessiva corrisponde alla WPM effettiva.',
			h1Koch: 'Allenatore Morse Koch',
			introKoch:
				'Inizia con due caratteri, ascolta, scegli ciò che hai sentito e sblocca il successivo dopo una sessione solida. I progressi restano su questo dispositivo.',
			explainKoch:
				'Il metodo Koch mantiene una velocità di allenamento abbastanza alta e aggiunge caratteri solo dopo un riconoscimento accurato del set attuale.',
			orderKoch:
				'Il latino segue l’ordine Koch classico. Il russo segue la sequenza Morse verificata dell’allenatore.',
			sessionNoteKoch:
				'Ogni sessione riproduce {count} caratteri dal set sbloccato. Raggiungi {percent}% di accuratezza per sbloccare il successivo.',
			progressSaved: 'I progressi Koch sono salvati solo in questo browser.',
			progressLoading: 'Caricamento dei progressi Koch locali.',
			level: 'Livello {current} di {total} caratteri',
			symbols: 'Caratteri sbloccati: {symbols}',
			nextUnlock: 'Prossimo sblocco: {symbol}',
			ready: 'Tutti i caratteri di questo alfabeto sono sbloccati.',
			startKoch: 'Avvia sessione Koch',
			questionProgress: 'Domanda {current} di {total}',
			replay: 'Riascolta',
			correct: 'Corretto.',
			incorrect: 'Non esatto. Il carattere era {answer}.',
			next: 'Avanti',
			sessionComplete: 'Sessione completata',
			accuracy: 'Accuratezza: {percent}%',
			promoted: 'Nuovo carattere sbloccato: {symbol}',
			completed: 'Hai sbloccato l’intero set Koch per questo alfabeto.',
			keepPracticing:
				'Continua a esercitarti. Sblocca il successivo al {percent}% o più.',
			backKoch: 'Torna alle impostazioni Koch',
			h1Farn: 'Allenatore Morse Farnsworth',
			introFarn:
				'Imposta la velocità di carattere e una velocità effettiva più lenta. Le pause seguono la formula ARRL PARIS; la pratica resta locale.',
			explainFarn:
				'Il timing Farnsworth mantiene punti e linee alla WPM di carattere e colloca il tempo extra nelle pause tra lettere e parole.',
			methodNote:
				'Questo strumento usa lo standard PARIS (31 unità di carattere e 19 di spacing), non un semplice moltiplicatore di pausa.',
			sessionLength: 'Lunghezza sessione',
			settingsSaved: 'Le impostazioni Farnsworth sono salvate solo in questo browser.',
			settingsLoading: 'Caricamento delle impostazioni Farnsworth locali.',
			gapSummary:
				'A {characterWpm} / {effectiveWpm} WPM, la pausa di lettera è {letterGapMs} ms e quella di parola {wordGapMs} ms.',
			startFarn: 'Avvia pratica Farnsworth',
			sessionCompleteFarn: 'Pratica completata',
			backFarn: 'Torna alle impostazioni Farnsworth',
		},
	}
	return packUi(map[locale])
}

function buildSlavic (locale) {
	const pl = {
		kochTitle: 'Trener Morse’a metoda Kocha | First Calc',
		kochDescription:
			'Ćwicz Morse’a metodą Kocha: stopniowe znaki, regulowana prędkość i odblokowanie według dokładności.',
		farnsworthTitle: 'Trener Morse’a Farnswortha | First Calc',
		farnsworthDescription:
			'Ćwicz Morse’a z niezależnym WPM znaku i efektywnym według odstępów Farnswortha ARRL PARIS.',
		openKoch: 'Otwórz trenera Kocha',
		openFarnsworth: 'Otwórz trenera Farnswortha',
		kochBlurb:
			'Stopniowo wprowadzaj znaki i odblokuj kolejny po dokładnych sesjach rozpoznawania.',
		farnsworthBlurb:
			'Zachowaj szybką prędkość znaku i wydłuż przerwy między literami i słowami dla czytelniejszego słuchu.',
		kochNav: 'Trener Kocha',
		farnsworthNav: 'Trener Farnswortha',
		characterWpm: 'Prędkość znaku',
		effectiveWpm: 'Prędkość efektywna',
		timingNoteFarnsworth:
			'Elementy znaku zachowują WPM znaku. Przerwy liter i słów wynikają ze wzoru Farnswortha ARRL PARIS, aby ogólna prędkość odpowiadała efektywnej WPM.',
		h1Koch: 'Trener Morse’a metoda Kocha',
		introKoch:
			'Zacznij od dwóch znaków, słuchaj, wybierz usłyszane i odblokuj kolejny po dobrej sesji. Postęp zostaje na tym urządzeniu.',
		explainKoch:
			'Metoda Kocha utrzymuje dość wysoką prędkość treningu i dodaje znaki dopiero po dokładnym rozpoznaniu bieżącego zestawu.',
		orderKoch:
			'Łacina podąża za klasyczną kolejnością Kocha. Rosyjski podąża za zweryfikowaną sekwencją Morse’a trenera.',
		sessionNoteKoch:
			'Każda sesja odtwarza {count} znaków z odblokowanego zestawu. Osiągnij {percent}% dokładności, aby odblokować kolejny.',
		progressSaved: 'Postęp Kocha jest przechowywany tylko w tej przeglądarce.',
		progressLoading: 'Ładowanie lokalnego postępu Kocha.',
		level: 'Poziom {current} z {total} znaków',
		symbols: 'Odblokowane znaki: {symbols}',
		nextUnlock: 'Następne odblokowanie: {symbol}',
		ready: 'Wszystkie znaki tego alfabetu są odblokowane.',
		startKoch: 'Rozpocznij sesję Kocha',
		questionProgress: 'Pytanie {current} z {total}',
		replay: 'Powtórz',
		correct: 'Poprawnie.',
		incorrect: 'Niezupełnie. Znak to {answer}.',
		next: 'Dalej',
		sessionComplete: 'Sesja zakończona',
		accuracy: 'Dokładność: {percent}%',
		promoted: 'Odblokowano nowy znak: {symbol}',
		completed: 'Odblokowałeś pełny zestaw Kocha dla tego alfabetu.',
		keepPracticing:
			'Ćwicz dalej. Odblokuj kolejny znak przy {percent}% lub wyżej.',
		backKoch: 'Wróć do ustawień Kocha',
		h1Farn: 'Trener Morse’a Farnswortha',
		introFarn:
			'Ustaw prędkość znaku i wolniejszą efektywną. Przerwy wynikają ze wzoru ARRL PARIS; praktyka pozostaje lokalna.',
		explainFarn:
			'Timing Farnswortha utrzymuje kropki i kreski przy WPM znaku i umieszcza dodatkowy czas w przerwach między literami i słowami.',
		methodNote:
			'To narzędzie używa standardu PARIS (31 jednostek znaku i 19 odstępu), a nie prostego mnożnika przerwy.',
		sessionLength: 'Długość sesji',
		settingsSaved: 'Ustawienia Farnswortha są przechowywane tylko w tej przeglądarce.',
		settingsLoading: 'Ładowanie lokalnych ustawień Farnswortha.',
		gapSummary:
			'Przy {characterWpm} / {effectiveWpm} WPM przerwa litery to {letterGapMs} ms, a słowa {wordGapMs} ms.',
		startFarn: 'Rozpocznij praktykę Farnswortha',
		sessionCompleteFarn: 'Ćwiczenie zakończone',
		backFarn: 'Wróć do ustawień Farnswortha',
	}
	return packUi(pl)
}

function buildTurkic (locale) {
	const tr = {
		kochTitle: 'Koch Mors eğitmeni | First Calc',
		kochDescription:
			'Koch yöntemiyle Mors çalışın: kademeli karakterler, ayarlanabilir hız ve doğruluğa göre açılma.',
		farnsworthTitle: 'Farnsworth Mors eğitmeni | First Calc',
		farnsworthDescription:
			'ARRL PARIS Farnsworth aralığıyla bağımsız karakter ve etkili WPM kullanarak Mors çalışın.',
		openKoch: 'Koch eğitmenini aç',
		openFarnsworth: 'Farnsworth eğitmenini aç',
		kochBlurb:
			'Karakterleri kademeli ekleyin ve doğru tanıma oturumlarından sonra sonrakini açın.',
		farnsworthBlurb:
			'Hızlı karakter hızını koruyun; daha net dinleme için harf ve sözcük aralarını uzatın.',
		kochNav: 'Koch eğitmeni',
		farnsworthNav: 'Farnsworth eğitmeni',
		characterWpm: 'Karakter hızı',
		effectiveWpm: 'Etkili hız',
		timingNoteFarnsworth:
			'Karakter öğeleri karakter WPM’de kalır. Harf ve sözcük araları ARRL PARIS Farnsworth formülünü izler; genel hız etkili WPM ile eşleşir.',
		h1Koch: 'Koch Mors eğitmeni',
		introKoch:
			'İki karakterle başlayın, dinleyin, duyduğunuzu seçin ve güçlü bir oturumdan sonra sonrakini açın. İlerleme bu cihazda kalır.',
		explainKoch:
			'Koch yöntemi eğitim hızını oldukça yüksek tutar ve karakterleri yalnızca mevcut set doğru tanındığında ekler.',
		orderKoch:
			'Latin klasik Koch sırasını izler. Rusça, doğrulanmış eğitmen Mors dizisini izler.',
		sessionNoteKoch:
			'Her oturum açık setinizden {count} karakter çalar. Sonrakini açmak için %{percent} doğruluğa ulaşın.',
		progressSaved: 'Koch ilerlemesi yalnızca bu tarayıcıda saklanır.',
		progressLoading: 'Yerel Koch ilerlemesi yükleniyor.',
		level: '{total} karakterden {current}. düzey',
		symbols: 'Açık karakterler: {symbols}',
		nextUnlock: 'Sonraki açılış: {symbol}',
		ready: 'Bu alfabenin tüm karakterleri açıldı.',
		startKoch: 'Koch oturumunu başlat',
		questionProgress: 'Soru {current} / {total}',
		replay: 'Yeniden çal',
		correct: 'Doğru.',
		incorrect: 'Tam değil. Karakter {answer} idi.',
		next: 'Sonraki',
		sessionComplete: 'Oturum tamamlandı',
		accuracy: 'Doğruluk: %{percent}',
		promoted: 'Yeni karakter açıldı: {symbol}',
		completed: 'Bu alfabe için tam Koch setini açtınız.',
		keepPracticing:
			'Çalışmaya devam edin. Sonrakini %{percent} veya üzerinde açın.',
		backKoch: 'Koch ayarlarına dön',
		h1Farn: 'Farnsworth Mors eğitmeni',
		introFarn:
			'Karakter hızını ve daha yavaş etkili hızı ayarlayın. Aralıklar ARRL PARIS formülünü izler; pratik yerel kalır.',
		explainFarn:
			'Farnsworth zamanlaması nokta ve çizgileri karakter WPM’de tutar; ekstra süreyi harf ve sözcük aralarına koyar.',
		methodNote:
			'Bu araç basit bir aralık çarpanı yerine PARIS standardını (31 karakter ve 19 aralık birimi) kullanır.',
		sessionLength: 'Oturum uzunluğu',
		settingsSaved: 'Farnsworth ayarları yalnızca bu tarayıcıda saklanır.',
		settingsLoading: 'Yerel Farnsworth ayarları yükleniyor.',
		gapSummary:
			'{characterWpm} / {effectiveWpm} WPM’de harf aralığı {letterGapMs} ms, sözcük aralığı {wordGapMs} ms.',
		startFarn: 'Farnsworth pratiğini başlat',
		sessionCompleteFarn: 'Pratik tamamlandı',
		backFarn: 'Farnsworth ayarlarına dön',
	}
	return packUi(tr)
}

function buildMalay (locale) {
	const id = {
		kochTitle: 'Pelatih Morse Koch | First Calc',
		kochDescription:
			'Latih Morse dengan metode Koch: pengenalan karakter bertahap, kecepatan dapat diatur, dan buka kunci berdasarkan akurasi.',
		farnsworthTitle: 'Pelatih Morse Farnsworth | First Calc',
		farnsworthDescription:
			'Latih Morse dengan WPM karakter dan efektif terpisah menggunakan jarak Farnsworth ARRL PARIS.',
		openKoch: 'Buka pelatih Koch',
		openFarnsworth: 'Buka pelatih Farnsworth',
		kochBlurb:
			'Perkenalkan karakter secara bertahap dan buka yang berikutnya setelah sesi pengenalan yang akurat.',
		farnsworthBlurb:
			'Pertahankan kecepatan karakter yang cepat sambil memperpanjang jeda huruf dan kata agar lebih mudah didengar.',
		kochNav: 'Pelatih Koch',
		farnsworthNav: 'Pelatih Farnsworth',
		characterWpm: 'Kecepatan karakter',
		effectiveWpm: 'Kecepatan efektif',
		timingNoteFarnsworth:
			'Elemen karakter tetap pada WPM karakter. Jeda huruf dan kata mengikuti rumus Farnsworth ARRL PARIS agar kecepatan keseluruhan sesuai WPM efektif.',
		h1Koch: 'Pelatih Morse Koch',
		introKoch:
			'Mulai dengan dua karakter, dengarkan, pilih yang Anda dengar, dan buka karakter berikutnya setelah sesi yang kuat. Kemajuan tetap di perangkat ini.',
		explainKoch:
			'Metode Koch menjaga kecepatan latihan cukup tinggi dan menambah karakter hanya setelah set saat ini dikenali dengan akurat.',
		orderKoch:
			'Latin mengikuti urutan Koch klasik. Rusia mengikuti urutan Morse terverifikasi dari pelatih.',
		sessionNoteKoch:
			'Setiap sesi memutar {count} karakter dari set yang terbuka. Capai akurasi {percent}% untuk membuka karakter berikutnya.',
		progressSaved: 'Kemajuan Koch hanya disimpan di peramban ini.',
		progressLoading: 'Memuat kemajuan Koch lokal.',
		level: 'Tingkat {current} dari {total} karakter',
		symbols: 'Karakter terbuka: {symbols}',
		nextUnlock: 'Pembukaan berikutnya: {symbol}',
		ready: 'Semua karakter alfabet ini sudah terbuka.',
		startKoch: 'Mulai sesi Koch',
		questionProgress: 'Pertanyaan {current} dari {total}',
		replay: 'Putar ulang',
		correct: 'Benar.',
		incorrect: 'Belum tepat. Karakternya {answer}.',
		next: 'Berikutnya',
		sessionComplete: 'Sesi selesai',
		accuracy: 'Akurasi: {percent}%',
		promoted: 'Karakter baru dibuka: {symbol}',
		completed: 'Anda telah membuka set Koch penuh untuk alfabet ini.',
		keepPracticing:
			'Tetap berlatih. Buka karakter berikutnya pada {percent}% atau lebih.',
		backKoch: 'Kembali ke pengaturan Koch',
		h1Farn: 'Pelatih Morse Farnsworth',
		introFarn:
			'Atur kecepatan karakter dan kecepatan efektif yang lebih lambat. Jeda mengikuti rumus ARRL PARIS; latihan tetap lokal.',
		explainFarn:
			'Waktu Farnsworth menjaga titik dan garis pada WPM karakter dan menempatkan waktu ekstra pada jeda huruf dan kata.',
		methodNote:
			'Alat ini menggunakan standar PARIS (31 unit karakter dan 19 unit jarak), bukan pengali jeda sederhana.',
		sessionLength: 'Panjang sesi',
		settingsSaved: 'Pengaturan Farnsworth hanya disimpan di peramban ini.',
		settingsLoading: 'Memuat pengaturan Farnsworth lokal.',
		gapSummary:
			'Pada {characterWpm} / {effectiveWpm} WPM, jeda huruf {letterGapMs} ms dan jeda kata {wordGapMs} ms.',
		startFarn: 'Mulai latihan Farnsworth',
		sessionCompleteFarn: 'Latihan selesai',
		backFarn: 'Kembali ke pengaturan Farnsworth',
	}
	return packUi(id)
}

function packUi (s) {
	return {
		meta: {
			kochTitle: s.kochTitle,
			kochDescription: s.kochDescription,
			farnsworthTitle: s.farnsworthTitle,
			farnsworthDescription: s.farnsworthDescription,
		},
		hub: {
			openKoch: s.openKoch,
			openFarnsworth: s.openFarnsworth,
			kochBlurb: s.kochBlurb,
			farnsworthBlurb: s.farnsworthBlurb,
		},
		nav: { koch: s.kochNav, farnsworth: s.farnsworthNav },
		audio: {
			characterWpm: s.characterWpm,
			effectiveWpm: s.effectiveWpm,
			timingNoteFarnsworth: s.timingNoteFarnsworth,
		},
		koch: {
			h1: s.h1Koch,
			intro: s.introKoch,
			explain: s.explainKoch,
			order: s.orderKoch,
			sessionNote: s.sessionNoteKoch,
			progressSaved: s.progressSaved,
			progressLoading: s.progressLoading,
			level: s.level,
			symbols: s.symbols,
			nextUnlock: s.nextUnlock,
			ready: s.ready,
			start: s.startKoch,
			questionProgress: s.questionProgress,
			replay: s.replay,
			correct: s.correct,
			incorrect: s.incorrect,
			next: s.next,
			sessionComplete: s.sessionComplete,
			accuracy: s.accuracy,
			promoted: s.promoted,
			completed: s.completed,
			keepPracticing: s.keepPracticing,
			back: s.backKoch,
		},
		farnsworth: {
			h1: s.h1Farn,
			intro: s.introFarn,
			explain: s.explainFarn,
			methodNote: s.methodNote,
			sessionLength: s.sessionLength,
			settingsSaved: s.settingsSaved,
			settingsLoading: s.settingsLoading,
			gapSummary: s.gapSummary,
			start: s.startFarn,
			questionProgress: s.questionProgress,
			replay: s.replay,
			correct: s.correct,
			incorrect: s.incorrect,
			next: s.next,
			sessionComplete: s.sessionCompleteFarn,
			accuracy: s.accuracy,
			back: s.backFarn,
		},
	}
}

function seoFromUiLocale (locale, uiPatch) {
	if (locale === 'en') return SEO.en
	if (locale === 'ru') return SEO.ru
	// Derive SEO blocks from UI strings + English structure for remaining locales
	const title = uiPatch.meta.kochTitle
	const description = uiPatch.meta.kochDescription
	const fTitle = uiPatch.meta.farnsworthTitle
	const fDescription = uiPatch.meta.farnsworthDescription
	const base = structuredClone(SEO.en)
	base.koch.title = title
	base.koch.description = description
	base.koch.definition = uiPatch.koch.intro
	base.koch.sections[0].heading = uiPatch.koch.explain.slice(0, 48)
	base.koch.sections[0].body = uiPatch.koch.explain
	base.koch.sections[1].body = uiPatch.koch.sessionNote
		.replace('{count}', '20')
		.replace('{percent}', '90')
	base.koch.sections[2].body = uiPatch.koch.progressSaved
	base.koch.faq[0].answer = uiPatch.koch.sessionNote
		.replace('{count}', '20')
		.replace('{percent}', '90')
	base.koch.faq[2].answer = uiPatch.koch.progressSaved
	base.koch.exampleBody = uiPatch.koch.order
	base.farnsworth.title = fTitle
	base.farnsworth.description = fDescription
	base.farnsworth.definition = uiPatch.farnsworth.intro
	base.farnsworth.sections[0].body = uiPatch.farnsworth.explain
	base.farnsworth.sections[1].body = uiPatch.farnsworth.methodNote
	base.farnsworth.sections[2].body = uiPatch.farnsworth.settingsSaved
	base.farnsworth.faq[0].answer = uiPatch.farnsworth.methodNote
	base.farnsworth.faq[2].answer = uiPatch.farnsworth.settingsSaved
	base.farnsworth.exampleBody = uiPatch.farnsworth.gapSummary
		.replace('{characterWpm}', '18')
		.replace('{effectiveWpm}', '12')
		.replace('{letterGapMs}', '…')
		.replace('{wordGapMs}', '…')
	// Localized related headings from existing seo hub when present later
	return base
}

for (const locale of LOCALES) {
	const uiPath = path.join(ROOT, 'locales', locale, 'morse-code', 'ui.json')
	const seoPath = path.join(ROOT, 'locales', locale, 'morse-code', 'seo.json')
	const ui = JSON.parse(fs.readFileSync(uiPath, 'utf8'))
	const seo = JSON.parse(fs.readFileSync(seoPath, 'utf8'))

	let uiPatch
	if (locale === 'en') uiPatch = UI.en
	else if (locale === 'ru') uiPatch = UI.ru
	else if (locale === 'de') uiPatch = EXTRA_UI.de
	else uiPatch = translateFromEnglish(locale)

	if (!uiPatch) throw new Error(`Missing UI patch for ${locale}`)

	// Fix EN/RU nextUnlock keys used by component
	if (uiPatch.koch.nextUnlock == null && uiPatch.koch.next) {
		// already normalized above for en/ru
	}

	deepMerge(ui, uiPatch)
	const seoPatch = seoFromUiLocale(locale, uiPatch)
	deepMerge(seo, seoPatch)

	// Update trainer FAQ that previously deferred Koch/Farnsworth
	if (seo.trainer?.faq?.[1]) {
		const deferred = seo.trainer.faq[1]
		if (
			typeof deferred.answer === 'string' &&
			/deferred|остают|bleiben|quedan|restent|ficam|restano|pozostają|kalır|tetap/i.test(
				deferred.answer,
			)
		) {
			deferred.answer =
				locale === 'en'
					? 'Koch and Farnsworth trainers are available as separate tools on this site. This page focuses on character lessons and audio recognition.'
					: locale === 'ru'
						? 'Тренажёры Коха и Фарнсворта доступны как отдельные инструменты на этом сайте. Эта страница посвящена урокам знаков и аудированию.'
						: deferred.answer.replace(
							/deferred|остаютcя отложенными|bleiben.*|quedan.*|restent.*|ficam.*|restano.*|pozostają.*|kalır.*|tetap.*/i,
							'are available as separate tools',
						)
		}
	}

	fs.writeFileSync(uiPath, `${JSON.stringify(ui, null, '\t')}\n`)
	fs.writeFileSync(seoPath, `${JSON.stringify(seo, null, '\t')}\n`)
	console.log('patched', locale)
}

console.log('done')
