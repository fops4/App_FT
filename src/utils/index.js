import { format, parseISO, isToday, isYesterday } from 'date-fns'
import { fr } from 'date-fns/locale'

export const formatMontant = (n) =>
  new Intl.NumberFormat('fr-CM', { maximumFractionDigits: 0 }).format(n ?? 0) + ' XAF'

export const formatMontantCourt = (n) => {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + 'M XAF'
  if (n >= 1_000)     return (n / 1_000).toFixed(0)     + 'k XAF'
  return n + ' XAF'
}

export const formatDate = (d) => {
  if (!d) return '—'
  const date = typeof d === 'string' ? parseISO(d) : d
  if (isToday(date))     return "Aujourd'hui " + format(date, 'HH:mm')
  if (isYesterday(date)) return 'Hier '         + format(date, 'HH:mm')
  return format(date, 'd MMM yyyy, HH:mm', { locale: fr })
}

export const formatDateCourte = (d) => {
  if (!d) return '—'
  const date = typeof d === 'string' ? parseISO(d) : d
  return format(date, 'd MMM yyyy', { locale: fr })
}

export const pctVariation = (actuel, precedent) => {
  if (!precedent) return null
  return ((actuel - precedent) / precedent) * 100
}

export const modeReglementLabel = (mode) => ({
  especes:       'Espèces',
  carte:         'Carte',
  mobile_money:  'Mobile Money',
  credit:        'Crédit',
}[mode] ?? mode)

export const statutVenteLabel = (s) => ({
  brouillon: { label: 'Brouillon', cls: 'badge-neutral' },
  validee:   { label: 'Validée',   cls: 'badge-success' },
  annulee:   { label: 'Annulée',   cls: 'badge-danger'  },
}[s] ?? { label: s, cls: 'badge-neutral' })

export const statutCommandeLabel = (s) => ({
  brouillon: { label: 'Brouillon',  cls: 'badge-neutral' },
  envoyee:   { label: 'Envoyée',    cls: 'badge-info'    },
  partielle: { label: 'Part. reçue',cls: 'badge-warning' },
  recue:     { label: 'Reçue',      cls: 'badge-success' },
  annulee:   { label: 'Annulée',    cls: 'badge-danger'  },
}[s] ?? { label: s, cls: 'badge-neutral' })

export const stockStatut = (actuel, minimum) => {
  if (actuel === 0)            return { cls: 'danger',  label: 'Rupture' }
  if (actuel < minimum)        return { cls: 'warning', label: 'Stock bas' }
  if (actuel < minimum * 1.5)  return { cls: 'warning', label: 'Faible' }
  return                              { cls: 'ok',      label: 'OK' }
}
