import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  useGetHistoryUnreadQuery,
  useGetMyExecutionsQuery,
  useMarkHistoryReadMutation,
} from '@/entities/execution'
import { formatDate } from '@/shared/lib/format'
import { listContainer, listItem } from '@/shared/lib/motion'
import { Button, Card, CardContent, CoinAmount, EmptyState, ListRowSkeleton, StatusBadge } from '@/shared/ui'

const STATUSES = ['', 'approved', 'rejected', 'expired'] as const

export function HistoryPage() {
  const { t } = useTranslation()
  const reduce = useReducedMotion()
  const [status, setStatus] = useState('')
  const { data, isLoading } = useGetMyExecutionsQuery({ status: status || undefined, limit: 100 })
  const { data: unread } = useGetHistoryUnreadQuery()
  const [markRead] = useMarkHistoryReadMutation()

  // Being on this tab is the "read" event — on open, and again if a verdict
  // arrives over the socket while the user is still looking at the list.
  useEffect(() => {
    if (unread && unread.count > 0) markRead()
  }, [unread, markRead])

  const items = (data?.items || []).filter((s) =>
    status ? true : ['approved', 'rejected', 'expired'].includes(s.status),
  )

  return (
    <div>
      <h1 className="text-3xl font-bold mb-5 tracking-tight">{t('history.title')}</h1>

      <div className="flex gap-2 mb-4 flex-wrap">
        {STATUSES.map((s) => (
          <Button
            key={s || 'all'}
            size="sm"
            variant={status === s ? 'default' : 'secondary'}
            onClick={() => setStatus(s)}
          >
            {s ? t(`statuses.${s}`) : t('history.filterAll')}
          </Button>
        ))}
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <ListRowSkeleton key={i} />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState emoji="🕓" text={t('history.empty')} />
      ) : (
        <motion.div
          className="space-y-3"
          variants={reduce ? undefined : listContainer}
          initial={reduce ? undefined : 'hidden'}
          animate={reduce ? undefined : 'show'}
        >
          <AnimatePresence mode="popLayout">
            {items.map((s) => (
              <motion.div
                key={s.id}
                layout={!reduce}
                variants={reduce ? undefined : listItem}
                exit={reduce ? undefined : 'exit'}
              >
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="font-semibold">{s.keyword ?? s.application_name ?? t('offers.installTask')}</div>
                      <StatusBadge status={s.status} />
                    </div>
                    <div className="flex items-center justify-between mt-1 text-sm">
                      <CoinAmount value={s.reward_snapshot} className="text-brand-green" />
                      <span className="text-muted-foreground">
                        {formatDate(s.reviewed_at || s.submitted_at || s.started_at)}
                      </span>
                    </div>
                    {s.status === 'rejected' && s.reviewer_comment && (
                      <div className="mt-2 text-sm text-red-600 bg-destructive/10 rounded-xl px-3 py-2">
                        {t('history.rejectedReason')}: {s.reviewer_comment}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  )
}
