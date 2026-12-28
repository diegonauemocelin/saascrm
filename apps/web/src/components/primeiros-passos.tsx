import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowRightIcon, CheckCircle2Icon, CircleDashedIcon, Loader2Icon, SparklesIcon, XIcon } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { api, errorMessage } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { cn } from '@/lib/utils'

interface Step {
  key: string
  title: string
  text: string
  done: boolean
  to: string
  module: string
  action?: 'ramo'
  minutes: number
}

interface Ramo {
  key: string
  label: string
  hint: string
}

interface View {
  show: boolean
  steps: Step[]
  done: number
  total: number
  minutesLeft: number
  ramo: string | null
  ramos: Ramo[]
}

interface Preview {
  label: string
  count: number
  plan: { customerTypes: string[]; lostReasons: string[]; quickReplies: string[]; form: string | null; automation: string | null }
  skipped: string[]
}

/**
 * Escolha do ramo: mostra o que vai ser criado (só o que falta e o que o plano tem) e aplica. Aplicar de novo não
 * duplica nem muda o que a empresa já editou.
 */
function RamoDialog({ open, ramos, current, onClose }: { open: boolean; ramos: Ramo[]; current: string | null; onClose: () => void }) {
  const qc = useQueryClient()
  const [picked, setPicked] = useState<string | null>(current)
  const preview = useQuery({ queryKey: ['primeiros-passos-ramo', picked], queryFn: () => api.get<Preview>(`/primeiros-passos/ramo/previa?ramo=${encodeURIComponent(picked!)}`), enabled: open && !!picked })
  const apply = useMutation({
    mutationFn: () => api.post<{ message: string }>('/primeiros-passos/ramo', { ramo: picked }),
    onSuccess: (r) => {
      toast.success(r.message)
      void qc.invalidateQueries({ queryKey: ['primeiros-passos'] })
      void qc.invalidateQueries({ queryKey: ['primeiros-passos-ramo'] })
      void qc.invalidateQueries({ queryKey: ['ramo-empresa'] })
      onClose()
    },
    onError: (e) => toast.error(errorMessage(e)),
  })
  const p = preview.data
  const lines = p
    ? [
        p.plan.form && `Formulário de captura "${p.plan.form}"`,
        p.plan.quickReplies.length && `${p.plan.quickReplies.length} respostas rápidas do chat (${p.plan.quickReplies.join(', ')})`,
        p.plan.customerTypes.length && `Tipos de cliente: ${p.plan.customerTypes.join(', ')}`,
        p.plan.lostReasons.length && `Motivos de perda: ${p.plan.lostReasons.join(', ')}`,
        p.plan.automation && `Automação "${p.plan.automation}" (desligada, para você revisar antes de ligar)`,
      ].filter((x): x is string => !!x)
    : []
  return (
    <Dialog open={open} onOpenChange={(o) => !o && !apply.isPending && onClose()}>
      <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Escolher o ramo da empresa</DialogTitle>
          <DialogDescription>Traz modelos prontos para o seu segmento. Os textos entre [colchetes] são para trocar pelos da sua empresa. Nada do que você já cadastrou é alterado.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label="Ramo da empresa">
          {ramos.map((r) => (
            <button
              key={r.key}
              type="button"
              role="radio"
              aria-checked={picked === r.key}
              onClick={() => setPicked(r.key)}
              className={cn('rounded-lg border p-3 text-left transition hover:border-primary', picked === r.key && 'border-primary bg-primary/5 ring-1 ring-primary')}
            >
              <p className="text-sm font-semibold">{r.label}</p>
              <p className="text-xs text-muted-foreground">{r.hint}</p>
            </button>
          ))}
        </div>
        {picked && (
          <div className="rounded-lg border bg-muted/40 p-3 text-sm">
            {preview.isLoading ? (
              <p className="flex items-center gap-2 text-muted-foreground">
                <Loader2Icon className="size-4 animate-spin" /> Conferindo o que já existe…
              </p>
            ) : preview.isError ? (
              <p className="text-destructive">{errorMessage(preview.error)}</p>
            ) : p && lines.length ? (
              <>
                <p className="font-medium">Vai ser criado:</p>
                <ul className="mt-1 list-disc space-y-0.5 pl-5 text-muted-foreground">
                  {lines.map((l) => (
                    <li key={l}>{l}</li>
                  ))}
                </ul>
              </>
            ) : (
              <p className="text-muted-foreground">Os modelos deste ramo já estão na empresa. Confirmar só grava o ramo escolhido (também usado na galeria de e-mails).</p>
            )}
            {!!p?.skipped.length && <p className="mt-2 text-xs text-muted-foreground">Fora do seu plano: {p.skipped.join('; ')}.</p>}
          </div>
        )}
        <DialogFooter>
          <Button variant="ghost" onClick={onClose} disabled={apply.isPending}>
            Cancelar
          </Button>
          <Button onClick={() => apply.mutate()} disabled={!picked || apply.isPending || preview.isLoading}>
            {apply.isPending ? <Loader2Icon className="animate-spin" /> : <SparklesIcon />} Aplicar os modelos
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

/**
 * Cadastro guiado da empresa nova (tela inicial do administrador): ramo, marca, equipe, WhatsApp, contatos, primeiro
 * formulário e rastreamento do site. Cada passo fica marcado quando está feito (conferido pelos dados da empresa); o
 * cartão some quando tudo está pronto ou ao dispensar.
 */
export function PrimeirosPassos({ className }: { className?: string }) {
  const { me } = useAuth()
  const qc = useQueryClient()
  const [ramoOpen, setRamoOpen] = useState(false)
  const q = useQuery({ queryKey: ['primeiros-passos'], queryFn: () => api.get<View>('/primeiros-passos'), enabled: !!me?.role.isSystem, staleTime: 60_000 })
  const dismiss = useMutation({
    mutationFn: () => api.post('/primeiros-passos/dispensar'),
    onSuccess: () => void qc.invalidateQueries({ queryKey: ['primeiros-passos'] }),
    onError: (e) => toast.error(errorMessage(e)),
  })
  const d = q.data
  if (!d?.show) return null
  const pct = Math.round((d.done / Math.max(1, d.total)) * 100)
  const next = d.steps.find((s) => !s.done)
  return (
    <Card className={cn('border-[color:var(--brand)]/40', className)}>
      <CardHeader className="flex flex-row items-start justify-between gap-3">
        <div className="min-w-0">
          <CardTitle>Deixe a empresa pronta em uns 10 minutos</CardTitle>
          <CardDescription>
            {d.done} de {d.total} passos feitos ({pct}%){d.minutesLeft ? ` · faltam uns ${d.minutesLeft} min` : ''}. Com eles prontos, a equipe já atende pelo WhatsApp e o site já traz contatos.
          </CardDescription>
          <div className="mt-2 h-2 w-full max-w-sm overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Cadastro guiado feito">
            <div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${pct}%` }} />
          </div>
        </div>
        <Button variant="ghost" size="sm" onClick={() => dismiss.mutate()} disabled={dismiss.isPending} title="Não mostrar mais">
          <XIcon /> Dispensar
        </Button>
      </CardHeader>
      <CardContent>
        <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {d.steps.map((s, i) => (
            <li key={s.key} className={cn('flex flex-col rounded-lg border p-3', s.done && 'bg-emerald-50/60 dark:bg-emerald-500/5', s.key === next?.key && 'border-[color:var(--brand)]')}>
              <span className="flex items-center gap-1.5 text-sm font-medium">
                {s.done ? <CheckCircle2Icon className="size-4 text-emerald-600" /> : <CircleDashedIcon className="size-4 text-muted-foreground" />}
                Passo {i + 1}
                {s.done ? <span className="text-xs font-normal text-emerald-700 dark:text-emerald-400">· feito</span> : <span className="text-xs font-normal text-muted-foreground">· {s.minutes} min</span>}
              </span>
              <p className={cn('mt-1 font-medium', s.done && 'text-muted-foreground line-through')}>{s.title}</p>
              <p className="mt-0.5 flex-1 text-xs text-muted-foreground">{s.text}</p>
              {s.action === 'ramo' ? (
                <Button variant="link" size="sm" className="h-auto self-start px-0" onClick={() => setRamoOpen(true)}>
                  {s.done ? 'Trocar ou aplicar de novo' : 'Escolher agora'} <ArrowRightIcon />
                </Button>
              ) : (
                (!s.done || s.key === 'formulario' || s.key === 'rastreamento') && (
                  <Button asChild variant="link" size="sm" className="h-auto self-start px-0">
                    <Link to={s.to}>
                      {s.done ? 'Abrir' : 'Fazer agora'} <ArrowRightIcon />
                    </Link>
                  </Button>
                )
              )}
            </li>
          ))}
        </ol>
      </CardContent>
      {ramoOpen && <RamoDialog open={ramoOpen} ramos={d.ramos} current={d.ramo} onClose={() => setRamoOpen(false)} />}
    </Card>
  )
}
