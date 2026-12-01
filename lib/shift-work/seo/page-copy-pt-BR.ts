/**
 * Brazilian Portuguese SSR editorial copy for Phase 6D selected pages.
 *
 * Natural Brazilian Portuguese (not European PT). Avoids unsupported CLT /
 * labor-law claims. Pattern pages reuse verified engine examples with BR
 * terminology (escala, plantão, folgas).
 */

import type { PatternLandingCopy } from '@/lib/shift-work/seo/pattern-page-copy'
import { PATTERN_PAGE_COPY } from '@/lib/shift-work/seo/pattern-page-copy'

const PATTERN_PT: Record<string, Partial<PatternLandingCopy>> = {
	'2-on-2-off': {
		h1: 'Calendário de escala 2x2',
		definition:
			'Uma escala 2x2 é um ciclo rotativo de 4 dias com 2 inícios consecutivos de plantão seguidos de 2 posições sem novo início. No exemplo verificado do First Calc, os dias de trabalho são plantões de 12 horas a partir das 08:00, salvo personalização.',
	},
	'3-on-3-off': {
		h1: 'Calendário de escala 3x3',
		definition:
			'Uma escala 3x3 é um ciclo rotativo de 6 dias com 3 inícios consecutivos de plantão seguidos de 3 posições sem novo início. Útil para planejar folgas em bloco na jornada de trabalho.',
	},
	'4-on-4-off': {
		h1: 'Calendário de escala 4x4',
		definition:
			'Uma escala 4x4 (às vezes chamada de escala de revezamento 4x4) é um ciclo de 8 dias com 4 inícios de plantão e 4 posições sem novo início. Ajuda a planejar a vida em torno de um bloco repetido de trabalho e folgas.',
	},
	'5-on-2-off': {
		h1: 'Calendário de escala 5x2',
		definition:
			'Uma escala 5x2 é um ciclo de 7 dias com 5 inícios de plantão e 2 posições sem novo início. Parece uma semana pesada de trabalho, mas continua sendo um ciclo livre — não necessariamente segunda a sexta no calendário civil.',
	},
	'7-on-7-off': {
		h1: 'Calendário de escala 7x7',
		definition:
			'Uma escala 7x7 divide uma quinzena em uma semana de inícios de plantão e uma semana sem novos inícios — útil para planejar semanas de trabalho e folgas.',
	},
	'24-48': {
		h1: 'Calendário de escala 24x48',
		definition:
			'Uma escala no estilo 24x48 descreve um plantão de 24 horas seguido de cerca de 48 horas de espaçamento civil nominal de descanso. O exemplo verificado do First Calc usa um ciclo de três dias. Continuação noturna e fuso horário definem quais datas civis têm trabalho. Não é a escala oficial de um corpo de bombeiros.',
	},
}

export function getPtBrPatternLandingCopy (
	slug: string,
): PatternLandingCopy | null {
	const base = PATTERN_PAGE_COPY[slug]
	const overlay = PATTERN_PT[slug]
	if (!base || !overlay) return null
	return {
		...base,
		...overlay,
		useCases: [
			'Planejar folgas e compromissos ao longo do ciclo da escala',
			'Contar dias de folga completa em um exemplo anual com primeiro dia de ciclo definido',
			'Explicar o padrão de trabalho e folgas para a família ou parceiro(a)',
		],
		limitations: [
			'Locais de trabalho podem usar durações, horários ou deslocamentos diferentes.',
			'Isto não é orientação de folha, horas extras ou legislação trabalhista (CLT).',
			'As estatísticas anuais desta página valem apenas para o exemplo público fixo.',
			'A sobreposição com fins de semana depende do primeiro dia do ciclo.',
		],
		faqs: [
			{
				question: `Toda escala ${overlay.h1?.replace('Calendário de escala ', '') || slug} é idêntica?`,
				answer:
					'Não. Horários de início, duração do plantão e deslocamentos variam. O First Calc publica apenas este ciclo explícito verificado.',
			},
			...(overlay.faqs || []),
		],
	}
}

export const PT_BR_HUB_COPY = {
	eyebrow: 'First Calc',
	h1: 'Ferramentas de Escala de Trabalho',
	intro:
		'Planeje sua vida em torno da escala — calendários privados no navegador, construídos sobre padrões rotativos verificados.',
	openCalendar: 'Abrir calendário de escalas',
	openCalendarHelp: 'Monte um ciclo personalizado, aplique alterações e consulte qualquer data.',
	methodologyTitle: 'Metodologia',
	methodologyBlurb:
		'Como contamos inícios de plantão, dias com trabalho, dias de folga completa e horas nominais versus decorridas.',
} as const

export const PT_BR_METHODOLOGY_INTRO = {
	h1: 'Metodologia de escalas',
	intro:
		'Como o First Calc modela escalas rotativas. Esta página descreve os contratos de cálculo implementados — não garantias de marketing nem certificações profissionais.',
} as const

/** Full Brazilian Portuguese methodology body (Phase 6D). */
export const PT_BR_METHODOLOGY_SECTIONS: readonly {
	title: string
	body: string
	list?: readonly string[]
}[] = [
	{
		title: 'Aritmética do ciclo',
		body:
			'Uma escala armazena um ciclo ordenado de ids de definição de plantão. O comprimento do ciclo é o número de posições. A posição de uma data civil é calculada a partir do primeiro dia do ciclo (âncora), do deslocamento do ciclo e da distância em dias, com aritmética modular.',
	},
	{
		title: 'Primeiro dia do ciclo (âncora)',
		body:
			'A data âncora é a origem inclusiva do ciclo. Com deslocamento 0, a âncora mapeia para a posição 0. Um deslocamento diferente de zero salta essa quantidade de posições a partir da origem antes de ler o padrão. A âncora nem sempre é o primeiro dia de trabalho.',
	},
	{
		title: 'Inícios de plantão versus dias com trabalho',
		body:
			'Um início de plantão é a data civil em que o plantão começa. Uma posição do ciclo sem novo início é um slot em que o padrão repetido não inicia um novo plantão — e não é automaticamente um dia de folga completa se um plantão longo de um dia anterior ainda estiver em curso. Dias com trabalho (datas civis ocupadas) são todos os dias civis sobrepostos pelo intervalo de trabalho resolvido, incluindo continuidade noturna. Dias de folga completa não têm sobreposição de trabalho. As estatísticas reportam inícios, dias com trabalho e folgas completas separadamente.',
	},
	{
		title: 'Descanso decorrido contínuo versus espaçamento civil nominal',
		body:
			'O descanso decorrido contínuo é o tempo real entre instantes de intervalo resolvidos: do fim de um plantão ao início do próximo após a resolução de fuso. O espaçamento civil nominal descreve a separação de relógio ou de calendário que as pessoas nomeiam no dia a dia (por exemplo, “cerca de 96 horas de folga” em um rótulo 48x96). Essas quantidades podem diferir em transições de horário de verão. Nomes como 24x48, 48x96 e 24x72 referem-se ao espaçamento civil nominal; não garantem que o descanso decorrido contínuo seja sempre idêntico ao rótulo em todo fuso.',
	},
	{
		title: 'Horas nominais versus decorridas',
		body:
			'A duração nominal vem da definição do plantão (comprimento agendado). A duração decorrida é o comprimento do intervalo resolvido no fuso. Minutos decorridos recortados respeitam os limites do período de relatório. Minutos de intervalo podem constar nas definições; a calculadora atual não os subtrai das horas decorridas recortadas.',
	},
	{
		title: 'Plantões noturnos e de vários dias',
		body:
			'Plantões mais longos que o restante de um dia civil continuam nas datas seguintes. As células do calendário podem mostrar inícios de plantão, ocupação por continuidade ou dias de folga completa. Em exemplos no estilo 48x96, um plantão nominal de 48 horas com cerca de 96 horas de espaçamento civil de descanso ainda depende do tempo civil e do horário de verão para a pegada exata no calendário e para o descanso decorrido contínuo.',
	},
	{
		title: 'Fuso horário e horário de verão',
		body:
			'Cada escala tem um fuso IANA. A resolução de intervalos usa essa zona, então transições de horário de verão podem alterar a duração decorrida em relação aos minutos nominais. Exemplos públicos neste site frequentemente usam UTC como referência estável e declaram essa escolha ao lado das tabelas. Exemplos públicos em português do Brasil podem usar America/Sao_Paulo quando documentado na página.',
	},
	{
		title: 'Limites do período de relatório',
		body:
			'Os períodos de relatório são janelas inclusivas de datas civis com um fuso de relatório. Limites públicos de data e expansão interna seguem os contratos de Arquitetura (incluindo lookback para continuidade). Datas civis inexistentes são rejeitadas.',
	},
	{
		title: 'Quais padrões aparecem nas ferramentas',
		body:
			'Somente padrões verificados e liberáveis são oferecidos na interface. Rotações nomeadas complexas permanecem indisponíveis até passarem por essa verificação. As páginas de escala sempre referenciam esses ids liberáveis. Padrões nacionais brasileiros como 12x36 ou 6x1 não são publicados como presets até validação e aprovação do responsável.',
	},
	{
		title: 'Limitações de cálculo',
		body: '',
		list: [
			'Sem motores de folha, multiplicadores de hora extra ou licenças estatutárias.',
			'Sem alegar que um padrão genérico equivale à escala oficial de um órgão.',
			'Tabelas anuais de exemplo dependem do primeiro dia do ciclo, do deslocamento e do fuso — não devem ser citadas como constantes universais.',
			'As escalas podem ser salvas no navegador e restauradas de um backup JSON. PDF, impressão, ICS e CSV são gerados localmente — escalas pessoais não são enviadas.',
			'Isto não é orientação de CLT, horas extras ou compliance trabalhista.',
		],
	},
	{
		title: 'Como as definições permanecem honestas',
		body:
			'O comportamento de cálculo é coberto por testes automatizados. Mudanças de fórmula ou contrato exigem fonte citada ou testes focados. Marcadores de revisão de páginas públicas mudam somente após atualizações de conteúdo significativas — não para “frescor” artificial.',
	},
]

export const PT_BR_DOT_SSR = {
	lede:
		'Encontre dias em que as duas pessoas estão de folga. Um dia conta como folga em comum somente quando nenhuma das escalas tem trabalho naquele dia no fuso do relatório — incluindo trabalho noturno iniciado no dia anterior.',
	definitionTitle: 'O que é uma folga em comum?',
	definitionBody:
		'Uma data civil é folga em comum quando a Escala A e a Escala B não têm trabalho sobrepondo aquele dia no fuso horário comum do relatório. Horas livres parciais não são estimadas a partir de intervalos não posicionados.',
	exampleTitle: 'Exemplo reproduzível',
	overnightTitle: 'Plantões noturnos e fusos',
	overnightBody:
		'Plantões noturnos e de vários dias podem cobrir datas civis depois do início. A comparação usa o mesmo motor de intervalos do calendário e verifica a ocupação em um fuso de relatório compartilhado — que pode diferir do fuso de cada escala.',
	questionsTitle: 'Perguntas',
	methodTitle: 'Metodologia',
} as const

/** Documented public-example timezone for Brazilian SSR examples. */
export const PT_BR_PUBLIC_EXAMPLE_TIMEZONE = 'America/Sao_Paulo'
