export type Role = 'user' | 'super_admin'
export type Platform = 'ios' | 'android'
export type Store = 'appstore' | 'playmarket' | 'rustore'
export type CampaignType = 'install' | 'install_review'
export type CampaignStatus = 'draft' | 'active' | 'paused' | 'completed' | 'archived'
export type ExecutionStatus =
  | 'in_progress'
  | 'submitted'
  | 'approved'
  | 'rejected'
  | 'expired'
export type WithdrawalStatus = 'pending' | 'paid' | 'rejected'
export type WithdrawalMethod = 'gift_code' | 'phone'
/** Carriers Capitalist can top up. The value is the provider's own channel name. */
export type MobileOperator = 'MTS' | 'BEELINE' | 'MEGAFON' | 'TELE2' | 'YOTA' | 'TMOBILE'

export interface User {
  id: string
  email: string
  full_name: string | null
  avatar_url: string | null
  role: Role
  balance: string
  is_blocked: boolean
  platform: Platform | null
  country: string | null
  created_at: string
}

/** CRM view of a user: the same row plus how their referrals are doing. */
export interface AdminUser extends User {
  referral_code: string | null
  referrals_count: number
  referral_earned: string
}

export interface ReferralInvitee {
  id: string
  email: string
  full_name: string | null
  created_at: string
  /** What the invitee earned on tasks. */
  earned: string
  /** What that has already paid their inviter. */
  bonus_paid: string
}

export interface ReferralSummary {
  code: string
  link: string
  invited_count: number
  earned: string
  /** Share of an invitee's task reward that goes to the inviter, in percent. */
  percent: string
  invited: ReferralInvitee[]
}

export interface AdminReferralSummary extends ReferralSummary {
  invited_by: ReferralInvitee | null
}

export interface AuthResponse {
  access: string
  refresh: string
  user: User
}

// ---- Applications & campaigns (admin) ----
export interface Application {
  id: string
  name: string
  platform: Platform
  store: Store
  store_url: string
  icon_url: string | null
  notes: string | null
  created_at: string
}

export interface Keyword {
  id: string
  keyword: string
  percent: number
  position: number | null
  auto_position: number | null
  auto_position_at: string | null
  auto_position_status: 'ranked' | 'not_ranked' | null
}

export interface CampaignAvailability {
  reason: 'scheduled_gap' | 'paused_today' | 'daily_limit' | 'hourly_limit'
  limit: number | null
  used: number
}

export interface Campaign {
  id: string
  type: CampaignType
  price: string
  hourly_limit: number | null
  daily_limit: number | null
  daily_limit_mode: 'constant' | 'scheduled'
  daily_schedule: Record<string, number>
  requires_open: boolean
  requires_rating: boolean
  requires_review: boolean
  rating_weights: Record<string, number>
  show_application_name: boolean
  use_standard_instruction: boolean
  instruction_text: string | null
  instruction_media_url: string | null
  use_standard_review_instruction: boolean
  review_instruction: string | null
  review_instruction_media_url: string | null
  use_standard_rating_instruction: boolean
  rating_instruction_text: string | null
  rating_instruction_media_url: string | null
  allowed_countries: string[]
  status: CampaignStatus
  total_target: number | null
  allow_repeat: boolean
  repeat_after_days: number | null
  completed_count: number
  created_at: string
  application: Application
  keywords: Keyword[]
  today_count: number
  /** Set when an active campaign still can't be taken by anyone right now. */
  availability: CampaignAvailability | null
}

// ---- Offers (user feed) ----
export interface Offer {
  campaign_id: string
  keyword_id: string | null
  application_name: string | null
  icon_url: string | null
  platform: Platform
  store: Store
  keyword: string | null
  price: string
  type: CampaignType
}

export interface OfferDetail extends Offer {
  keyword_position: number | null
  keyword_country: string | null
  requires_open: boolean
  requires_rating: boolean
  requires_review: boolean
  instruction_text: string | null
  instruction_media_url: string | null
  review_instruction_text: string | null
  review_instruction_media_url: string | null
  rating_instruction_text: string | null
  rating_instruction_media_url: string | null
}

// ---- Executions ----
export type ScreenshotKind = 'main' | 'review' | 'rating'

export interface Screenshot {
  id: string
  kind: ScreenshotKind
  file_path: string
  uploaded_at: string
}

export interface Execution {
  id: string
  campaign_id: string
  user_id: string
  status: ExecutionStatus
  started_at: string
  deadline_at: string
  submitted_at: string | null
  reviewed_at: string | null
  reviewer_comment: string | null
  reward_snapshot: string
  assigned_rating: number | null
  application_name: string | null
  icon_url: string | null
  keyword: string | null
  screenshots: Screenshot[]
}

export interface AdminExecution extends Execution {
  user: { id: string; email: string; full_name: string | null }
}

// ---- Gift codes & withdrawals ----
export interface Denomination {
  id: string
  label: string
  price_rub: string
  is_active: boolean
  sort: number
  available_count: number
}

/** One distinct face value found in an imported plati.market table. The
 *  mapping to our denominations is the admin's call: guessing it would hand a
 *  user the wrong card for their money. */
export interface GiftImportGroup {
  value: string | null
  currency: string | null
  count: number
  importable: number
  denomination_id: string | null
}

export interface GiftImportProblem {
  line: number
  text: string
  /** Stable code, phrased in the interface — see admin.gift.import.problem.* */
  reason: string
}

export interface GiftImportResult {
  dry_run: boolean
  parsed: number
  ready: number
  imported: number
  duplicates_in_db: number
  groups: GiftImportGroup[]
  problems: GiftImportProblem[]
  problems_total: number
}

export interface GiftCodeAdmin {
  id: string
  denomination_id: string
  card_number: string
  card_code: string
  status: 'available' | 'issued'
  created_at: string
  issued_at: string | null
  user: { id: string; email: string; full_name: string | null } | null
}

export interface DenominationPublic {
  id: string
  label: string
  price_rub: string
  available: boolean
}

export interface PhonePayoutOptions {
  /** false hides the whole option — an unconfigured deploy reports this. */
  enabled: boolean
  /** Limits on what the user types, i.e. what leaves the balance. */
  min_amount: string
  max_amount: string
  /** The provider's cut, which the user covers. */
  fee_percent: string
  operators: MobileOperator[]
}

/** One amount split by the backend. Never computed in the client: its
 *  rounding and the server's would drift, and the figure shown would stop
 *  matching the figure paid. */
export interface PhonePayoutQuote {
  amount: string
  payout_amount: string
  fee: string
}

export interface Withdrawal {
  id: string
  user_id: string
  amount: string
  currency: string
  method: WithdrawalMethod
  denomination_label: string | null
  status: WithdrawalStatus
  admin_comment: string | null
  created_at: string
  processed_at: string | null
  card_number: string | null
  card_code: string | null
  phone: string | null
  /** What reached the phone: `amount` less the provider's fee. */
  payout_amount: string | null
  operator: MobileOperator | null
  failure_reason: string | null
}

export interface AdminWithdrawal {
  id: string
  user_id: string
  amount: string
  currency: string
  method: WithdrawalMethod
  denomination_label: string | null
  status: WithdrawalStatus
  admin_comment: string | null
  created_at: string
  processed_at: string | null
  /** The card actually handed to the user (null until the payout happened). */
  card_number: string | null
  card_code: string | null
  /** Phone payouts: destination and what the provider reports about it. */
  phone: string | null
  /** Transferred to the carrier; `amount` less the fee the user covered. */
  payout_amount: string | null
  operator: MobileOperator | null
  provider_ref: string | null
  provider_state: string | null
  provider_fee: string | null
  failure_reason: string | null
  submit_attempts: number
  user: { id: string; email: string; full_name: string | null }
}

/** Our float at the payment provider, as the CRM shows it. */
export interface PayoutBalance {
  enabled: boolean
  accounts: { number: string; currency: string; name: string; balance: number }[]
  error: string | null
}

// ---- Misc ----
export interface PublicSettings {
  currency: string
  min_withdrawal: string
  support_telegram_link: string
}

export interface UserStats {
  total_earned: string
  completed_installs: number
  balance: string
}

export interface GiftStockItem {
  label: string
  count: number
}

export interface DashboardStats {
  users_total: number
  users_active_today: number
  users_blocked: number
  campaigns_active: number
  executions_pending: number
  withdrawals_total: number
  installs_today: number
  total_balance: string
  users_above_threshold: number
  gift_stock: GiftStockItem[]
}

export type TipTapDoc = Record<string, unknown>

// ---- Feedback tickets ----
export type TicketType = 'cooperation' | 'question' | 'complaint' | 'suggestion' | 'other'
export type TicketStatus = 'open' | 'closed'

export interface TicketAttachment {
  kind: 'image' | 'file'
  url: string
  name: string
}

export interface TicketMessage {
  id: string
  sender: 'user' | 'admin'
  body: TipTapDoc
  attachments: TicketAttachment[]
  admin_name: string | null
  created_at: string
}

export interface TicketListItem {
  id: string
  type: TicketType
  status: TicketStatus
  created_at: string
  last_message_at: string
  unread: number
}

export interface Ticket extends TicketListItem {
  messages: TicketMessage[]
}

interface TicketUser {
  id: string
  email: string
  full_name: string | null
}

export interface AdminTicketListItem extends TicketListItem {
  user: TicketUser
}

export interface AdminTicket extends Ticket {
  user: TicketUser
}

export interface NewsArticle {
  id: string
  title: string
  cover_url: string | null
  accent: string | null
  body: TipTapDoc
  is_published: boolean
  sort: number
  published_at: string | null
  created_at: string
}

export interface Paginated<T> {
  items: T[]
  total: number
  limit: number
  offset: number
}
