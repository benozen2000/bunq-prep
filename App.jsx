import { useState } from "react";

const FEATURES = {
  "Payments & Cards": {
    color: "#E94560",
    icon: "💳",
    features: [
      {
        name: "Card Payment (POS)",
        desc: "Physical or virtual card payments at point-of-sale terminals. Core WAU metric. Includes contactless tap, chip & PIN, and magstripe.",
        events: [
          { name: "card_payment_initiated", type: "action" },
          { name: "card_payment_completed", type: "transaction" },
          { name: "card_payment_declined", type: "error" },
        ],
        fields: [
          { name: "transaction_id", type: "string" },
          { name: "user_id", type: "string" },
          { name: "amount", type: "decimal" },
          { name: "currency", type: "string" },
          { name: "merchant_name", type: "string" },
          { name: "merchant_category_code", type: "int" },
          { name: "payment_method", type: "enum", values: "physical|virtual|contactless" },
          { name: "location_country", type: "string" },
          { name: "location_city", type: "string" },
          { name: "is_international", type: "bool" },
          { name: "timestamp", type: "datetime" },
        ],
      },
      {
        name: "Online Payment",
        desc: "E-commerce card transactions. Includes 3D Secure verification. Tracks device type and recurring payment detection.",
        events: [
          { name: "online_payment_completed", type: "transaction" },
          { name: "online_payment_failed", type: "error" },
          { name: "3ds_verification_triggered", type: "system" },
        ],
        fields: [
          { name: "transaction_id", type: "string" },
          { name: "merchant_url", type: "string" },
          { name: "merchant_category_code", type: "int" },
          { name: "amount", type: "decimal" },
          { name: "device_type", type: "enum", values: "ios|android|web" },
          { name: "card_type", type: "enum", values: "physical|virtual" },
          { name: "is_recurring", type: "bool" },
        ],
      },
      {
        name: "Contactless (NFC)",
        desc: "Apple Pay, Google Pay, Fitbit Pay wallet setup and tap payments. Key onboarding milestone — early setup correlates with retention.",
        events: [
          { name: "wallet_setup_completed", type: "action" },
          { name: "contactless_payment", type: "transaction" },
        ],
        fields: [
          { name: "wallet_type", type: "enum", values: "apple_pay|google_pay|fitbit_pay" },
          { name: "device_model", type: "string" },
          { name: "amount", type: "decimal" },
          { name: "merchant_name", type: "string" },
        ],
      },
      {
        name: "SEPA Transfer",
        desc: "Bank-to-bank transfers within SEPA zone. Includes instant and scheduled. Recurring SEPA (salary) is a primary bank indicator.",
        events: [
          { name: "sepa_transfer_sent", type: "transaction" },
          { name: "sepa_transfer_received", type: "transaction" },
          { name: "sepa_direct_debit", type: "transaction" },
        ],
        fields: [
          { name: "amount", type: "decimal" },
          { name: "recipient_iban", type: "string" },
          { name: "recipient_type", type: "enum", values: "internal|external" },
          { name: "is_instant", type: "bool" },
          { name: "is_recurring", type: "bool" },
          { name: "description", type: "string" },
        ],
      },
      {
        name: "bunq.me Request",
        desc: "Personal payment request links shareable via QR, link, SMS, or email. Works for non-bunq users too. Potential acquisition channel.",
        events: [
          { name: "payment_request_created", type: "action" },
          { name: "payment_request_fulfilled", type: "transaction" },
          { name: "payment_request_expired", type: "system" },
        ],
        fields: [
          { name: "request_id", type: "string" },
          { name: "amount_requested", type: "decimal" },
          { name: "amount_received", type: "decimal" },
          { name: "share_method", type: "enum", values: "link|qr|sms|email" },
          { name: "fulfillment_time_hours", type: "float" },
        ],
      },
      {
        name: "Batch Payment",
        desc: "Send up to 100 payments at once. Primarily a business feature. Signals operational maturity of business users.",
        events: [
          { name: "batch_payment_executed", type: "transaction" },
        ],
        fields: [
          { name: "batch_id", type: "string" },
          { name: "payment_count", type: "int" },
          { name: "total_amount", type: "decimal" },
          { name: "account_type", type: "enum", values: "personal|business" },
        ],
      },
      {
        name: "Scan Invoice / QR",
        desc: "Camera-based payment initiation. Scan QR codes or physical invoices. AI-assisted amount and merchant detection.",
        events: [
          { name: "invoice_scanned", type: "action" },
          { name: "qr_scanned", type: "action" },
          { name: "scan_payment_completed", type: "transaction" },
          { name: "scan_failed", type: "error" },
        ],
        fields: [
          { name: "scan_type", type: "enum", values: "invoice|qr" },
          { name: "amount_detected", type: "decimal" },
          { name: "merchant_detected", type: "string" },
          { name: "camera_source", type: "enum", values: "live|gallery" },
          { name: "ai_assisted", type: "bool" },
        ],
      },
      {
        name: "Add Money (Top-up)",
        desc: "Fund your bunq account via 7 methods: Apple Pay, iDEAL/Wero (free), credit card (fees vary), bunq transfer, instant bank, bank transfer (2 days), or Paysafe cash deposit at physical locations.",
        events: [
          { name: "topup_initiated", type: "action" },
          { name: "topup_completed", type: "transaction" },
          { name: "topup_failed", type: "error" },
        ],
        fields: [
          { name: "method", type: "enum", values: "apple_pay|ideal_wero|credit_card|bunq_transfer|instant_bank|bank_transfer|cash_deposit" },
          { name: "amount", type: "decimal" },
          { name: "fee", type: "decimal" },
          { name: "is_free", type: "bool" },
          { name: "source_bank", type: "string" },
          { name: "processing_time", type: "enum", values: "instant|1_day|2_days" },
        ],
      },
      {
        name: "Tap to Pay (Merchant)",
        desc: "Turn iPhone into a payment terminal. Accept contactless payments from any card. Business feature available on Pro+ plans.",
        events: [
          { name: "tap_to_pay_activated", type: "action" },
          { name: "tap_to_pay_payment_received", type: "transaction" },
        ],
        fields: [
          { name: "amount", type: "decimal" },
          { name: "payer_type", type: "enum", values: "bunq_user|external" },
          { name: "device_model", type: "string" },
        ],
      },
    ],
  },
  "Accounts & Budgeting": {
    color: "#2980B9",
    icon: "🏦",
    features: [
      {
        name: "Sub-Accounts",
        desc: "Up to 25 separate bank accounts with individual IBANs (NL/DE/FR/ES/IE). Core budgeting feature. More sub-accounts correlate with higher retention.",
        events: [
          { name: "subaccount_created", type: "action" },
          { name: "subaccount_renamed", type: "action" },
          { name: "transfer_between_accounts", type: "transaction" },
          { name: "subaccount_closed", type: "action" },
        ],
        fields: [
          { name: "subaccount_id", type: "string" },
          { name: "subaccount_name", type: "string" },
          { name: "subaccount_count_total", type: "int" },
          { name: "iban_country", type: "enum", values: "NL|DE|FR|ES|IE" },
          { name: "balance", type: "decimal" },
        ],
      },
      {
        name: "Payment Sorter",
        desc: "Auto-route incoming money to sub-accounts by rules (percentage, fixed, remainder). Triggered on salary deposit. Earns 100 bunq Points.",
        events: [
          { name: "sorter_rule_created", type: "action" },
          { name: "sorter_rule_executed", type: "system" },
          { name: "sorter_rule_failed", type: "error" },
        ],
        fields: [
          { name: "rule_type", type: "enum", values: "percentage|fixed|remainder" },
          { name: "source_account", type: "string" },
          { name: "target_account", type: "string" },
          { name: "amount_sorted", type: "decimal" },
          { name: "trigger", type: "enum", values: "salary_deposit|any_deposit|manual" },
        ],
      },
      {
        name: "Budget Insights",
        desc: "AI-generated spending categorization with optional budget limits. Alerts when limits exceeded. Personalized budgeting insights on Pro+.",
        events: [
          { name: "insight_generated", type: "system" },
          { name: "insight_viewed", type: "engagement" },
          { name: "budget_limit_set", type: "action" },
          { name: "budget_limit_exceeded", type: "system" },
        ],
        fields: [
          { name: "category", type: "enum", values: "groceries|transport|dining|shopping|bills|entertainment|travel|health" },
          { name: "budget_amount", type: "decimal" },
          { name: "spent_amount", type: "decimal" },
          { name: "period", type: "enum", values: "weekly|monthly" },
        ],
      },
      {
        name: "Joint Account",
        desc: "Shared bank account with partner, family, or roommates. Configurable permissions. Social lock-in reduces churn.",
        events: [
          { name: "joint_account_created", type: "action" },
          { name: "joint_invite_sent", type: "action" },
          { name: "joint_invite_accepted", type: "action" },
          { name: "joint_transaction", type: "transaction" },
        ],
        fields: [
          { name: "account_id", type: "string" },
          { name: "member_count", type: "int" },
          { name: "relationship_type", type: "enum", values: "partner|family|roommates|business" },
          { name: "permission_level", type: "enum", values: "full|view_only|limited" },
        ],
      },
      {
        name: "Foreign Currency Account",
        desc: "Hold and transact in 22 global currencies. Separate from EUR sub-accounts. FX conversion at market rate.",
        events: [
          { name: "fx_account_created", type: "action" },
          { name: "fx_account_funded", type: "transaction" },
          { name: "fx_conversion", type: "transaction" },
        ],
        fields: [
          { name: "currency", type: "enum", values: "USD|GBP|CHF|PLN|SEK|DKK|NOK|CAD|TRY|AED|AUD|HUF|+10more" },
          { name: "balance", type: "decimal" },
          { name: "conversion_rate", type: "float" },
          { name: "conversion_amount", type: "decimal" },
        ],
      },
      {
        name: "External Bank Link",
        desc: "Connect and oversee accounts from other banks inside bunq. View external balances and transactions. Primary bank consolidation signal.",
        events: [
          { name: "external_bank_linked", type: "action" },
          { name: "external_bank_synced", type: "system" },
          { name: "external_bank_removed", type: "action" },
        ],
        fields: [
          { name: "bank_name", type: "string" },
          { name: "account_type", type: "enum", values: "checking|savings" },
          { name: "balance_visible", type: "bool" },
          { name: "transactions_visible", type: "bool" },
        ],
      },
      {
        name: "Child Account",
        desc: "Dedicated account for children with parental controls, spending limits, and automated pocket money. Created via Add Bank Account flow.",
        events: [
          { name: "child_account_created", type: "action" },
          { name: "pocket_money_configured", type: "action" },
          { name: "pocket_money_sent", type: "transaction" },
          { name: "child_spending_alert", type: "system" },
        ],
        fields: [
          { name: "child_age", type: "int" },
          { name: "pocket_money_amount", type: "decimal" },
          { name: "pocket_money_frequency", type: "enum", values: "weekly|biweekly|monthly" },
          { name: "spending_limit", type: "decimal" },
          { name: "parent_user_id", type: "string" },
        ],
      },
    ],
  },
  "Savings & Investments": {
    color: "#27AE60",
    icon: "📈",
    features: [
      {
        name: "Savings Account",
        desc: "Earn up to 3.01% on USD/GBP, 1.51% on EUR. Weekly interest payouts. Multiple savings accounts possible. Expected earnings calculator.",
        events: [
          { name: "savings_deposit", type: "transaction" },
          { name: "savings_withdrawal", type: "transaction" },
          { name: "interest_paid", type: "system" },
        ],
        fields: [
          { name: "savings_balance", type: "decimal" },
          { name: "deposit_amount", type: "decimal" },
          { name: "currency", type: "enum", values: "EUR|USD|GBP" },
          { name: "interest_rate", type: "float" },
          { name: "interest_amount", type: "decimal" },
          { name: "payout_frequency", type: "enum", values: "weekly" },
        ],
      },
      {
        name: "Term Deposits",
        desc: "Fixed-term savings with higher guaranteed rates. Lock money for set period. Auto-renew option. Launched Dec 2025.",
        events: [
          { name: "term_deposit_created", type: "action" },
          { name: "term_deposit_matured", type: "system" },
          { name: "term_deposit_early_withdrawal", type: "transaction" },
        ],
        fields: [
          { name: "principal_amount", type: "decimal" },
          { name: "term_months", type: "int" },
          { name: "interest_rate", type: "float" },
          { name: "maturity_date", type: "date" },
          { name: "auto_renew", type: "bool" },
        ],
      },
      {
        name: "Round-ups",
        desc: "Auto-save by rounding each card payment up to nearest euro. Micro-savings deposited into chosen savings account. Toggle on/off in settings.",
        events: [
          { name: "roundup_enabled", type: "action" },
          { name: "roundup_executed", type: "system" },
          { name: "roundup_disabled", type: "action" },
        ],
        fields: [
          { name: "transaction_amount", type: "decimal" },
          { name: "roundup_amount", type: "decimal" },
          { name: "target_savings_account", type: "string" },
          { name: "cumulative_roundups", type: "decimal" },
        ],
      },
      {
        name: "Crypto Trading",
        desc: "Buy/sell crypto directly in-app via Kraken. Price alerts. Portfolio view with Winners/Losers/New filters. Min €1 to start. Fee discounts by plan.",
        events: [
          { name: "crypto_buy", type: "transaction" },
          { name: "crypto_sell", type: "transaction" },
          { name: "crypto_alert_set", type: "action" },
          { name: "crypto_alert_triggered", type: "system" },
        ],
        fields: [
          { name: "asset", type: "enum", values: "BTC|ETH|SOL|ADA|XRP|..." },
          { name: "amount_crypto", type: "decimal" },
          { name: "amount_eur", type: "decimal" },
          { name: "fee", type: "decimal" },
          { name: "provider", type: "string", values: "kraken" },
        ],
      },
      {
        name: "Stock Trading",
        desc: "Fractional shares of US/EU stocks and ETFs. Social proof signals ('Bought by 33 people'). Fee discounts: 20% Pro, 50% Elite. Min €10.",
        events: [
          { name: "stock_buy", type: "transaction" },
          { name: "stock_sell", type: "transaction" },
          { name: "stock_watchlist_add", type: "engagement" },
          { name: "stock_social_proof_viewed", type: "engagement" },
        ],
        fields: [
          { name: "ticker", type: "string" },
          { name: "shares", type: "decimal" },
          { name: "amount_eur", type: "decimal" },
          { name: "fee", type: "decimal" },
          { name: "fee_discount_pct", type: "int", values: "20|50 (by plan)" },
          { name: "market", type: "enum", values: "US|EU" },
          { name: "is_fractional", type: "bool" },
          { name: "social_proof_count", type: "int" },
          { name: "category", type: "enum", values: "popular|etf|winners|losers|new" },
        ],
      },
      {
        name: "Savings Goal",
        desc: "Set named savings targets with amounts and deadlines. Track progress. Goal completion triggers system notification.",
        events: [
          { name: "savings_goal_set", type: "action" },
          { name: "savings_goal_updated", type: "action" },
          { name: "savings_goal_reached", type: "system" },
          { name: "savings_goal_removed", type: "action" },
        ],
        fields: [
          { name: "goal_amount", type: "decimal" },
          { name: "current_progress", type: "decimal" },
          { name: "goal_name", type: "string" },
          { name: "target_date", type: "date" },
        ],
      },
    ],
  },
  "Loyalty & Gamification": {
    color: "#D4AC0D",
    icon: "🏆",
    features: [
      {
        name: "bunq Points",
        desc: "Earn 1 point per €1 card spend (2 for Elite). Also earn from salary receipt, salary sorting, referrals. Redeem for airline miles (8K pts), Tiqets (500), Starbucks (3.5K), eSIM data (3K), personalized card (5K).",
        events: [
          { name: "points_earned", type: "system" },
          { name: "points_redeemed", type: "action" },
          { name: "reward_claimed", type: "action" },
          { name: "points_page_viewed", type: "engagement" },
        ],
        fields: [
          { name: "points_balance", type: "int" },
          { name: "points_earned_amount", type: "int" },
          { name: "earn_source", type: "enum", values: "card_spend|salary_received|salary_sorted|referral|promo" },
          { name: "earn_rate", type: "enum", values: "1pt_per_eur|2pt_per_eur_elite" },
          { name: "reward_type", type: "enum", values: "airline_miles|tiqets_discount|free_coffee|esim_data|personalized_card" },
          { name: "reward_cost_points", type: "int" },
        ],
      },
      {
        name: "Pay Spin & Win",
        desc: "Gamified promotion: earn spins from card payments at bars/restaurants/groceries. Chance to win cashback. Extra spins from referrals. Rotates seasonally.",
        events: [
          { name: "spin_earned", type: "system" },
          { name: "spin_used", type: "action" },
          { name: "spin_reward_won", type: "system" },
          { name: "promo_page_viewed", type: "engagement" },
        ],
        fields: [
          { name: "trigger_category", type: "enum", values: "bars_restaurants|groceries" },
          { name: "spin_count_available", type: "int" },
          { name: "reward_won", type: "enum", values: "cashback|nothing|bonus_spins" },
          { name: "reward_amount", type: "decimal" },
          { name: "source", type: "enum", values: "card_payment|referral|promo" },
        ],
      },
      {
        name: "Trees & Sustainability",
        desc: "Plant trees by spending: 1 tree per €250 (Pro) or €100 (Green). Track total trees and CO2 offset. Freedom of Choice: direct how your deposits are invested.",
        events: [
          { name: "tree_planted", type: "system" },
          { name: "sustainability_page_viewed", type: "engagement" },
          { name: "freedom_of_choice_set", type: "action" },
        ],
        fields: [
          { name: "total_trees_planted", type: "int" },
          { name: "co2_offset_kg", type: "decimal" },
          { name: "plant_rate", type: "enum", values: "per_250eur_pro|per_100eur_green" },
          { name: "investment_preference", type: "enum", values: "green|standard" },
        ],
      },
      {
        name: "Referral Program",
        desc: "Invite friends via any screen in the app. Both get rewards: €100 cash, €50 bonus interest, 100 spins, or personalized card. Monthly cap (visible as '1 left this month').",
        events: [
          { name: "referral_link_created", type: "action" },
          { name: "referral_link_shared", type: "action" },
          { name: "referral_signup", type: "action" },
          { name: "referral_activated", type: "action" },
          { name: "referral_reward_paid", type: "system" },
        ],
        fields: [
          { name: "referrer_id", type: "string" },
          { name: "referred_id", type: "string" },
          { name: "share_context", type: "enum", values: "home|cards|savings|stocks|crypto|profile" },
          { name: "reward_type", type: "enum", values: "cash_100eur|bonus_interest_50eur|personalized_card|spins_100" },
          { name: "referrals_remaining_this_month", type: "int" },
          { name: "referred_plan", type: "enum", values: "free|core|pro|elite" },
          { name: "days_to_activation", type: "int" },
        ],
      },
      {
        name: "Promotions & Cashback",
        desc: "Country-specific merchant cashback promotions (Albert Heijn NL, Glovo ES, Vinted FR, Amazon DE, etc.), partner deals (HYROX, Insify, Champions Travel), and the Amplifier Effect interest boost. Promotions rotate frequently and are geo-targeted.",
        events: [
          { name: "promo_viewed", type: "engagement" },
          { name: "promo_activated", type: "action" },
          { name: "cashback_earned", type: "transaction" },
          { name: "promo_expired", type: "system" },
          { name: "partner_deal_clicked", type: "engagement" },
        ],
        fields: [
          { name: "promo_id", type: "string" },
          { name: "promo_type", type: "enum", values: "cashback|voucher|interest_boost|partner_deal|spin_bonus" },
          { name: "merchant_name", type: "string", values: "albert_heijn|jumbo|glovo|vinted|amazon|mediamarkt|freenow|nextbike|..." },
          { name: "cashback_percentage", type: "float" },
          { name: "cashback_amount", type: "decimal" },
          { name: "target_country", type: "enum", values: "NL|DE|FR|ES|IE|all" },
          { name: "eligible_plan", type: "enum", values: "all|pro|elite" },
          { name: "promo_start_date", type: "date" },
          { name: "promo_end_date", type: "date" },
          { name: "is_partner_collab", type: "bool" },
        ],
      },
    ],
  },
  "Onboarding & Lifecycle": {
    color: "#F39C12",
    icon: "🚀",
    features: [
      {
        name: "KYC Verification",
        desc: "Identity verification flow. First step: choose account purpose (me / my business / me & partner / me & child). Then ID scan + video selfie. Expats often use residence permits instead of passports.",
        events: [
          { name: "kyc_account_type_selected", type: "action" },
          { name: "kyc_started", type: "action" },
          { name: "kyc_id_scanned", type: "action" },
          { name: "kyc_selfie_completed", type: "action" },
          { name: "kyc_approved", type: "system" },
          { name: "kyc_rejected", type: "system" },
        ],
        fields: [
          { name: "account_purpose", type: "enum", values: "personal|business|joint_partner|joint_child" },
          { name: "id_type", type: "enum", values: "passport|national_id|drivers_license|residence_permit" },
          { name: "is_expat", type: "bool" },
          { name: "country_of_issue", type: "string" },
          { name: "country_of_residence", type: "string" },
          { name: "verification_duration_sec", type: "int" },
          { name: "rejection_reason", type: "string" },
          { name: "retry_count", type: "int" },
        ],
      },
      {
        name: "Trial Period",
        desc: "30-day free trial starting at Elite tier. Users experience full feature set. Trial-to-paid conversion and features used during trial are key predictors.",
        events: [
          { name: "trial_started", type: "system" },
          { name: "trial_reminder_sent", type: "system" },
          { name: "trial_ended", type: "system" },
          { name: "trial_converted", type: "action" },
          { name: "trial_churned", type: "action" },
        ],
        fields: [
          { name: "trial_duration_days", type: "int" },
          { name: "plan_selected", type: "enum", values: "free|core|pro|elite" },
          { name: "days_active_during_trial", type: "int" },
          { name: "features_used_during_trial", type: "array" },
          { name: "first_transaction_day", type: "int" },
        ],
      },
      {
        name: "Plan Management",
        desc: "Subscription plan selection and changes. Free trial starts as Elite, users can switch. Student discount: Pro plan at €0/mo by sending enrollment proof to Finn AI for review.",
        events: [
          { name: "plan_selected", type: "action" },
          { name: "plan_upgraded", type: "action" },
          { name: "plan_downgraded", type: "action" },
          { name: "plan_cancelled", type: "action" },
          { name: "student_verification_submitted", type: "action" },
          { name: "student_verification_approved", type: "system" },
          { name: "student_verification_rejected", type: "system" },
        ],
        fields: [
          { name: "plan_from", type: "enum", values: "free|core|pro|elite" },
          { name: "plan_to", type: "enum", values: "free|core|pro|elite" },
          { name: "monthly_price", type: "decimal", values: "0|2.99|9.99|18.99" },
          { name: "is_student", type: "bool" },
          { name: "student_proof_type", type: "enum", values: "enrollment_letter|student_id|university_email" },
          { name: "finn_review_result", type: "enum", values: "approved|rejected|pending" },
          { name: "reason", type: "string" },
          { name: "days_on_previous_plan", type: "int" },
          { name: "trial_start", type: "bool" },
        ],
      },
      {
        name: "Invoice & Billing",
        desc: "Monthly subscription billing. Auto-debit or manual payment. Late payment is a strong churn predictor. Visible in Accounting section.",
        events: [
          { name: "invoice_generated", type: "system" },
          { name: "invoice_paid", type: "transaction" },
          { name: "invoice_failed", type: "error" },
          { name: "invoice_retry", type: "system" },
        ],
        fields: [
          { name: "invoice_id", type: "string" },
          { name: "amount", type: "decimal" },
          { name: "due_date", type: "date" },
          { name: "paid_date", type: "date" },
          { name: "days_to_pay", type: "int" },
          { name: "payment_method", type: "enum", values: "auto_debit|manual" },
        ],
      },
      {
        name: "Physical Card",
        desc: "Order physical Mastercard (plastic or metal). Personalize name and appearance. Card settings: daily limit, allowed countries (51), tip protection. Apple Pay setup prompt.",
        events: [
          { name: "card_ordered", type: "action" },
          { name: "card_shipped", type: "system" },
          { name: "card_activated", type: "action" },
          { name: "card_frozen", type: "action" },
          { name: "card_unfrozen", type: "action" },
          { name: "card_replaced", type: "action" },
        ],
        fields: [
          { name: "card_type", type: "enum", values: "plastic|metal" },
          { name: "days_to_activate", type: "int" },
          { name: "delivery_country", type: "string" },
          { name: "personalization", type: "bool" },
        ],
      },
      {
        name: "bunq Pack",
        desc: "Family/group plan: €29/mo for 4 accounts (4x Pro or 3x Pro + 1x Business). Members are invited via the app. Pack churn rate is significantly lower than individual plans due to social lock-in.",
        events: [
          { name: "pack_created", type: "action" },
          { name: "pack_invite_sent", type: "action" },
          { name: "pack_invite_accepted", type: "action" },
          { name: "pack_invite_declined", type: "action" },
          { name: "pack_member_left", type: "action" },
          { name: "pack_dissolved", type: "action" },
        ],
        fields: [
          { name: "pack_id", type: "string" },
          { name: "pack_composition", type: "enum", values: "4x_pro|3x_pro_1x_business" },
          { name: "pack_size_current", type: "int" },
          { name: "pack_size_max", type: "int", values: "4" },
          { name: "monthly_price", type: "decimal", values: "29.00" },
          { name: "inviter_user_id", type: "string" },
          { name: "invited_user_id", type: "string" },
          { name: "invite_status", type: "enum", values: "pending|accepted|declined|expired" },
          { name: "member_role", type: "enum", values: "owner|member" },
          { name: "days_as_member", type: "int" },
        ],
      },
    ],
  },
  "AI & Finn": {
    color: "#8E44AD",
    icon: "🤖",
    features: [
      {
        name: "Finn Chat",
        desc: "GenAI banking assistant. Handles account queries, support, student verification review. Escalates to human agents. Resolution rate and satisfaction tracked.",
        events: [
          { name: "finn_session_started", type: "engagement" },
          { name: "finn_query_sent", type: "engagement" },
          { name: "finn_response_received", type: "system" },
          { name: "finn_escalated_to_human", type: "action" },
        ],
        fields: [
          { name: "query_text", type: "string" },
          { name: "query_category", type: "enum", values: "account|payment|savings|technical|general" },
          { name: "resolution_type", type: "enum", values: "resolved|escalated|abandoned" },
          { name: "response_time_ms", type: "int" },
          { name: "user_satisfaction", type: "enum", values: "helpful|not_helpful|null" },
          { name: "session_duration_sec", type: "int" },
        ],
      },
      {
        name: "Fraud Detection",
        desc: "AI-powered real-time transaction monitoring. Alerts for unusual location, high amount, rapid succession, new merchant. User confirms or denies.",
        events: [
          { name: "fraud_alert_triggered", type: "system" },
          { name: "fraud_user_confirmed", type: "action" },
          { name: "fraud_user_denied", type: "action" },
          { name: "transaction_blocked", type: "system" },
        ],
        fields: [
          { name: "alert_type", type: "enum", values: "unusual_location|high_amount|rapid_succession|new_merchant" },
          { name: "transaction_id", type: "string" },
          { name: "risk_score", type: "float" },
          { name: "is_false_positive", type: "bool" },
        ],
      },
      {
        name: "Smart Notifications",
        desc: "AI-timed push notifications: transaction alerts, budget warnings, savings milestones, payment reminders, promos, security alerts. CTR by type is key metric.",
        events: [
          { name: "notification_sent", type: "system" },
          { name: "notification_opened", type: "engagement" },
          { name: "notification_dismissed", type: "engagement" },
          { name: "notification_settings_changed", type: "action" },
        ],
        fields: [
          { name: "notification_type", type: "enum", values: "transaction|budget_alert|savings_goal|payment_reminder|promo|security" },
          { name: "channel", type: "enum", values: "push|in_app|email" },
          { name: "time_to_open_sec", type: "int" },
          { name: "led_to_action", type: "bool" },
        ],
      },
      {
        name: "Speech Translation",
        desc: "Real-time language translation for merchant interactions while traveling. Tracks source/target language and usage context.",
        events: [
          { name: "translation_initiated", type: "action" },
          { name: "translation_completed", type: "system" },
        ],
        fields: [
          { name: "source_language", type: "string" },
          { name: "target_language", type: "string" },
          { name: "context", type: "enum", values: "merchant_interaction|support|travel" },
          { name: "duration_sec", type: "int" },
        ],
      },
    ],
  },
  "Travel & International": {
    color: "#16A085",
    icon: "✈️",
    features: [
      {
        name: "ZeroFX Payments",
        desc: "Zero markup on foreign currency payments. Free allowance varies by plan (5/mo Pro, 10/mo Elite). ZeroFX balance shown on Cards tab.",
        events: [
          { name: "fx_payment_completed", type: "transaction" },
        ],
        fields: [
          { name: "source_currency", type: "string" },
          { name: "target_currency", type: "string" },
          { name: "amount_source", type: "decimal" },
          { name: "amount_target", type: "decimal" },
          { name: "exchange_rate", type: "float" },
          { name: "is_zerofx", type: "bool" },
          { name: "monthly_fx_count", type: "int" },
          { name: "fx_free_remaining", type: "int" },
        ],
      },
      {
        name: "eSIM Data",
        desc: "In-app mobile data for travel. Install free eSIM, buy data packages. Save up to 90% on roaming. 8GB included with Elite plan.",
        events: [
          { name: "esim_activated", type: "action" },
          { name: "esim_data_purchased", type: "transaction" },
          { name: "esim_data_depleted", type: "system" },
        ],
        fields: [
          { name: "data_amount_gb", type: "float" },
          { name: "country", type: "string" },
          { name: "data_used_gb", type: "float" },
          { name: "cost", type: "decimal" },
          { name: "plan_included_data_gb", type: "float" },
        ],
      },
      {
        name: "Travel Insurance",
        desc: "Worldwide travel coverage on Elite plan. Medical, luggage, cancellation. Activate before trip. Claim filing and resolution tracked.",
        events: [
          { name: "insurance_activated", type: "system" },
          { name: "claim_filed", type: "action" },
          { name: "claim_approved", type: "system" },
          { name: "claim_denied", type: "system" },
        ],
        fields: [
          { name: "coverage_type", type: "enum", values: "medical|luggage|cancellation|all" },
          { name: "destination_country", type: "string" },
          { name: "trip_duration_days", type: "int" },
          { name: "claim_amount", type: "decimal" },
        ],
      },
    ],
  },
  "App Engagement": {
    color: "#C0392B",
    icon: "📱",
    features: [
      {
        name: "Session & Login",
        desc: "App open, session duration, login method (biometric/PIN). DAU/WAU/MAU stickiness ratios. Session patterns predict churn.",
        events: [
          { name: "app_opened", type: "engagement" },
          { name: "app_session_ended", type: "engagement" },
          { name: "login_biometric", type: "action" },
          { name: "login_pin", type: "action" },
        ],
        fields: [
          { name: "session_id", type: "string" },
          { name: "session_duration_sec", type: "int" },
          { name: "device_type", type: "enum", values: "ios|android" },
          { name: "app_version", type: "string" },
          { name: "os_version", type: "string" },
          { name: "screens_visited", type: "array" },
          { name: "login_method", type: "enum", values: "biometric|pin|password" },
        ],
      },
      {
        name: "Feature Discovery",
        desc: "Track first views and first uses of each feature. Discovery source (organic, notification, onboarding, Finn). Feature breadth correlates with retention.",
        events: [
          { name: "feature_first_viewed", type: "engagement" },
          { name: "feature_first_used", type: "action" },
          { name: "tooltip_shown", type: "system" },
          { name: "tooltip_dismissed", type: "engagement" },
          { name: "onboarding_step_completed", type: "action" },
        ],
        fields: [
          { name: "feature_name", type: "string" },
          { name: "days_since_signup", type: "int" },
          { name: "discovery_source", type: "enum", values: "organic|notification|onboarding|search|finn" },
        ],
      },
      {
        name: "Support",
        desc: "24/7 support via in-app chat (Finn AI first, human escalation), email, or SOS phone. Ticket categories, resolution time, and satisfaction rating tracked.",
        events: [
          { name: "support_ticket_opened", type: "action" },
          { name: "support_ticket_resolved", type: "system" },
          { name: "support_rating_given", type: "engagement" },
        ],
        fields: [
          { name: "ticket_category", type: "enum", values: "payment|card|account|kyc|technical|billing|fraud" },
          { name: "priority", type: "enum", values: "low|medium|high|urgent" },
          { name: "resolution_time_hours", type: "float" },
          { name: "rating", type: "int" },
          { name: "channel", type: "enum", values: "in_app_chat|email|sos_phone" },
          { name: "handled_by", type: "enum", values: "finn_ai|human_agent" },
        ],
      },
    ],
  },
};

const EVENT_TYPE_COLORS = {
  action: { bg: "#EBF5FB", text: "#2471A3", label: "User Action" },
  transaction: { bg: "#EAFAF1", text: "#1E8449", label: "Transaction" },
  system: { bg: "#F4ECF7", text: "#7D3C98", label: "System" },
  engagement: { bg: "#FEF9E7", text: "#B7950B", label: "Engagement" },
  error: { bg: "#FDEDEC", text: "#C0392B", label: "Error" },
};

const FIELD_TYPE_STYLES = {
  string: "#7f8c8d",
  int: "#2980b9",
  float: "#2980b9",
  decimal: "#27ae60",
  bool: "#e67e22",
  enum: "#8e44ad",
  date: "#16a085",
  datetime: "#16a085",
  array: "#c0392b",
};

const METRICS = {
  "Behavioral Dimensions": {
    color: "#2980B9",
    icon: "🧬",
    metrics: [
      {
        name: "Payment Activity Profile",
        definition: "Multi-axis view of how a user transacts: card frequency, transfer frequency, payment diversity, average amount. A user with zero card payments but heavy SEPA transfers is still active — just differently.",
        formula: "Per user per month, compute each axis independently",
        grain: "monthly per user",
        events: ["card_payment_completed", "online_payment_completed", "contactless_payment", "sepa_transfer_sent", "sepa_transfer_received", "fx_payment_completed"],
        fields: [{ name: "user_id", desc: "unique user identifier" }, { name: "month", desc: "calendar month (YYYY-MM)" }, { name: "card_txn_count", desc: "card payments (POS + online + contactless)" }, { name: "transfer_count", desc: "SEPA transfers sent" }, { name: "fx_txn_count", desc: "foreign currency transactions" }, { name: "unique_payment_methods", desc: "distinct methods: card, transfer, FX, etc." }, { name: "total_outbound", desc: "€ total money sent out" }, { name: "total_inbound", desc: "€ total money received" }, { name: "avg_txn_amount", desc: "€ average per transaction" }],
        segmentBy: ["plan_type", "country", "tenure_months"],
        watchFor: "Don't collapse this into a single 'active/inactive' flag. A savings-only user and a card-heavy user look identical in DAU but are completely different product users.",
        sql: `-- Payment activity profile per user per month
WITH user_monthly AS (
  SELECT
    user_id,
    DATE_TRUNC('month', txn_date) AS month,
    COUNT(*) FILTER (WHERE txn_type IN ('card','online','contactless')) AS card_txns,
    COUNT(*) FILTER (WHERE txn_type = 'sepa_out') AS transfers_out,
    COUNT(*) FILTER (WHERE txn_type = 'sepa_in') AS transfers_in,
    COUNT(*) FILTER (WHERE txn_type = 'fx') AS fx_txns,
    COUNT(DISTINCT txn_type) AS payment_method_diversity,
    SUM(amount) FILTER (WHERE direction = 'out') AS total_outbound,
    SUM(amount) FILTER (WHERE direction = 'in') AS total_inbound,
    AVG(amount) AS avg_txn_amount
  FROM transactions
  GROUP BY 1, 2
)
SELECT *,
  NTILE(5) OVER (PARTITION BY month ORDER BY card_txns) AS card_quintile,
  NTILE(5) OVER (PARTITION BY month ORDER BY total_inbound) AS deposit_quintile,
  NTILE(5) OVER (PARTITION BY month ORDER BY payment_method_diversity) AS diversity_quintile
FROM user_monthly`,
      },
      {
        name: "Savings & Investment Profile",
        definition: "How users grow money: savings balance, interest earned, crypto/stock positions, term deposits. A free plan user with no invoice but €50K in savings earning 3% interest is extremely valuable.",
        formula: "Snapshot balances + flow metrics per user per month",
        grain: "monthly snapshot + flow",
        events: ["savings_deposit", "savings_withdrawal", "interest_paid", "crypto_buy", "crypto_sell", "stock_buy", "stock_sell", "term_deposit_created", "roundup_executed"],
        fields: [{ name: "user_id", desc: "unique user identifier" }, { name: "month", desc: "calendar month (YYYY-MM)" }, { name: "savings_balance", desc: "€ total across savings accounts" }, { name: "interest_earned", desc: "€ interest paid by bunq this period" }, { name: "crypto_holdings_eur", desc: "€ value of crypto portfolio" }, { name: "stock_holdings_eur", desc: "€ value of stock portfolio" }, { name: "term_deposit_balance", desc: "€ locked in term deposits" }, { name: "roundup_total", desc: "€ auto-saved via round-ups" }, { name: "net_savings_flow", desc: "€ deposits - withdrawals" }],
        segmentBy: ["plan_type", "has_savings_goal", "has_roundup", "country"],
        watchFor: "Free plan users with high savings balances generate interest margin revenue without subscription fees. They're invisible in WAU but highly profitable.",
        sql: `-- Savings & investment snapshot per user
WITH balances AS (
  SELECT
    user_id,
    DATE_TRUNC('month', snapshot_date) AS month,
    savings_balance,
    checking_balance,
    COALESCE(crypto_balance, 0) AS crypto_balance,
    COALESCE(stock_balance, 0) AS stock_balance,
    COALESCE(term_deposit_balance, 0) AS td_balance
  FROM balance_snapshots
  WHERE snapshot_date = DATE_TRUNC('month', snapshot_date) + INTERVAL '1 month' - INTERVAL '1 day'
),
flows AS (
  SELECT
    user_id,
    DATE_TRUNC('month', event_date) AS month,
    SUM(amount) FILTER (WHERE event = 'savings_deposit') AS deposits,
    SUM(amount) FILTER (WHERE event = 'savings_withdrawal') AS withdrawals,
    SUM(amount) FILTER (WHERE event = 'interest_paid') AS interest,
    SUM(amount) FILTER (WHERE event = 'roundup_executed') AS roundups,
    COUNT(*) FILTER (WHERE event IN ('crypto_buy','stock_buy')) AS investment_trades
  FROM events
  GROUP BY 1, 2
)
SELECT
  b.*,
  f.deposits, f.withdrawals, f.interest, f.roundups,
  f.investment_trades,
  b.savings_balance + b.crypto_balance + b.stock_balance + b.td_balance AS total_wealth,
  CASE
    WHEN b.crypto_balance + b.stock_balance > 0 AND b.savings_balance > 0 THEN 'diversified'
    WHEN b.savings_balance > 0 THEN 'saver_only'
    WHEN b.crypto_balance + b.stock_balance > 0 THEN 'investor_only'
    ELSE 'no_wealth'
  END AS wealth_profile
FROM balances b
LEFT JOIN flows f ON b.user_id = f.user_id AND b.month = f.month`,
      },
      {
        name: "Engagement Depth",
        definition: "Feature breadth (how many product categories used) and frequency. Captures users who only use one feature deeply vs users who dabble across many.",
        formula: "COUNT(DISTINCT feature_category) and frequency per category",
        grain: "monthly per user",
        events: ["card_payment_completed", "savings_deposit", "crypto_buy", "stock_buy", "sepa_transfer_sent", "roundup_executed", "sorter_rule_executed", "finn_query_sent", "promo_activated", "esim_activated"],
        fields: [{ name: "user_id", desc: "unique user identifier" }, { name: "month", desc: "calendar month (YYYY-MM)" }, { name: "feature_categories_used", desc: "count of distinct product areas used" }, { name: "primary_feature", desc: "most-used product category" }, { name: "sessions_count", desc: "app sessions in period" }, { name: "total_actions", desc: "all tracked events in period" }],
        segmentBy: ["plan_type", "tenure_months", "country"],
        watchFor: "3+ feature categories = ~2x retention. But a user deep in 1 feature (e.g., heavy stock trader) may have higher LTV than a dabbler across 4.",
        sql: `-- Feature breadth and depth per user
WITH user_features AS (
  SELECT
    user_id,
    DATE_TRUNC('month', event_date) AS month,
    CASE
      WHEN event_type IN ('card_payment','online_payment','contactless') THEN 'payments'
      WHEN event_type IN ('savings_deposit','savings_withdrawal','interest_paid','roundup') THEN 'savings'
      WHEN event_type IN ('crypto_buy','crypto_sell') THEN 'crypto'
      WHEN event_type IN ('stock_buy','stock_sell') THEN 'stocks'
      WHEN event_type IN ('sepa_transfer_sent','sepa_transfer_received') THEN 'transfers'
      WHEN event_type IN ('finn_query') THEN 'ai'
      WHEN event_type IN ('esim_activated','fx_payment') THEN 'travel'
      WHEN event_type IN ('promo_activated','cashback_earned','spin_used') THEN 'loyalty'
      ELSE 'other'
    END AS feature_category,
    COUNT(*) AS action_count
  FROM events
  GROUP BY 1, 2, 3
)
SELECT
  user_id,
  month,
  COUNT(DISTINCT feature_category) AS breadth,
  MAX(action_count) AS deepest_usage,
  ARRAY_AGG(DISTINCT feature_category) AS categories_used,
  -- Primary feature = most-used category
  FIRST_VALUE(feature_category) OVER (
    PARTITION BY user_id, month ORDER BY action_count DESC
  ) AS primary_feature,
  SUM(action_count) AS total_actions
FROM user_features
GROUP BY 1, 2`,
      },
      {
        name: "Primary Bank Signals",
        definition: "Composite of behaviors that indicate bunq is the user's main bank: salary receipt, bill payments, high balance, daily card use. Each signal is independent and trackable.",
        formula: "Boolean flags per signal, weighted composite 0-1",
        grain: "monthly per user",
        events: ["sepa_transfer_received", "sepa_direct_debit", "card_payment_completed", "sorter_rule_executed", "topup_completed"],
        fields: [{ name: "user_id", desc: "unique user identifier" }, { name: "month", desc: "calendar month (YYYY-MM)" }, { name: "receives_salary", desc: "TRUE if regular large inbound from same sender" }, { name: "recurring_payment_count", desc: "count of recurring merchants" }, { name: "avg_balance", desc: "€ mean balance in period" }, { name: "weekly_card_payer", desc: "TRUE if card payment in most weeks" }, { name: "primary_bank_score", desc: "0-1 composite: salary + recurring + balance + card use" }],
        segmentBy: ["plan_type", "country", "tenure_months"],
        watchFor: "Score > 0.7 = near-zero churn. Track the transition moment from secondary to primary — what triggers it?",
        sql: `-- Primary bank score with individual signal flags
WITH signals AS (
  SELECT
    u.user_id,
    DATE_TRUNC('month', e.event_date) AS month,
    -- Salary signal: recurring large inbound transfer (>1500 EUR, same sender, monthly)
    MAX(CASE WHEN e.event_type = 'sepa_in' AND e.amount > 1500
      AND e.sender_id IN (
        SELECT sender_id FROM events
        WHERE user_id = u.user_id AND event_type = 'sepa_in' AND amount > 1500
        GROUP BY sender_id HAVING COUNT(DISTINCT DATE_TRUNC('month', event_date)) >= 2
      ) THEN 1 ELSE 0 END) AS receives_salary,
    -- Recurring payments signal
    COUNT(DISTINCT CASE WHEN e.event_type = 'sepa_direct_debit' THEN e.merchant_id END) AS recurring_merchants,
    -- Balance signal
    AVG(CASE WHEN e.event_type = 'balance_snapshot' THEN e.balance END) AS avg_balance,
    -- Weekly card usage signal
    COUNT(DISTINCT CASE WHEN e.event_type IN ('card_payment','online_payment')
      THEN DATE_TRUNC('week', e.event_date) END) AS active_card_weeks
  FROM users u
  JOIN events e ON u.user_id = e.user_id
  GROUP BY 1, 2
)
SELECT *,
  (receives_salary * 0.4)
  + (LEAST(recurring_merchants / 3.0, 1.0) * 0.2)
  + (CASE WHEN avg_balance > 1000 THEN 1 WHEN avg_balance > 200 THEN 0.5 ELSE 0 END * 0.2)
  + (LEAST(active_card_weeks / 4.0, 1.0) * 0.2)
  AS primary_bank_score
FROM signals`,
      },
    ],
  },
  "Funnel & Lifecycle": {
    color: "#F39C12",
    icon: "🚀",
    metrics: [
      {
        name: "Onboarding Funnel",
        definition: "Step-by-step conversion: signup > KYC > trial > first deposit > first txn > activation. Uses LAG to compute drop-off between each step per user.",
        formula: "Per user: timestamp of each step. Per cohort: conversion rate between consecutive steps.",
        grain: "per user (event-level), aggregated by cohort",
        events: ["kyc_account_type_selected", "kyc_approved", "trial_started", "topup_completed", "card_payment_completed", "first_invoice_paid"],
        fields: [{ name: "user_id", desc: "unique user identifier" }, { name: "step_name", desc: "funnel step: kyc | trial | deposit | first_txn | activation" }, { name: "step_timestamp", desc: "when user reached this step" }, { name: "prev_step_timestamp", desc: "when user reached previous step" }, { name: "time_between_steps", desc: "days between consecutive steps" }, { name: "drop_off_step", desc: "last step user completed before leaving" }],
        segmentBy: ["country", "acquisition_channel", "device_type", "account_purpose", "is_expat"],
        watchFor: "Identify the biggest leak. Is it KYC (friction), first deposit (trust), or first transaction (value realization)?",
        sql: `-- Onboarding funnel with LAG for step-to-step timing
WITH user_steps AS (
  SELECT
    user_id,
    event_type AS step_name,
    MIN(event_date) AS step_date,
    CASE event_type
      WHEN 'kyc_account_type_selected' THEN 1
      WHEN 'kyc_approved' THEN 2
      WHEN 'trial_started' THEN 3
      WHEN 'topup_completed' THEN 4
      WHEN 'card_payment_completed' THEN 5
      WHEN 'first_invoice_paid' THEN 6
    END AS step_order
  FROM events
  WHERE event_type IN (
    'kyc_account_type_selected','kyc_approved','trial_started',
    'topup_completed','card_payment_completed','first_invoice_paid'
  )
  GROUP BY 1, 2
),
with_lag AS (
  SELECT *,
    LAG(step_date) OVER (PARTITION BY user_id ORDER BY step_order) AS prev_step_date,
    LAG(step_name) OVER (PARTITION BY user_id ORDER BY step_order) AS prev_step,
    step_date - LAG(step_date) OVER (PARTITION BY user_id ORDER BY step_order) AS days_between
  FROM user_steps
),
-- Find where each user dropped off
max_step AS (
  SELECT user_id, MAX(step_order) AS last_step_reached
  FROM user_steps GROUP BY 1
)
-- Aggregate: conversion between each pair of steps
SELECT
  step_name,
  COUNT(DISTINCT user_id) AS users_reached,
  COUNT(DISTINCT user_id)::FLOAT /
    FIRST_VALUE(COUNT(DISTINCT user_id)) OVER (ORDER BY MIN(step_order)) AS cum_conversion,
  AVG(days_between) AS avg_days_from_prev,
  MEDIAN(days_between) AS median_days_from_prev
FROM with_lag
GROUP BY step_name
ORDER BY MIN(step_order)`,
      },
      {
        name: "Activation Rate",
        definition: "% of trial users who pay first invoice within 30 days. THE metric bunq asked about in your case study.",
        formula: "COUNT(activated) / COUNT(trial_started) per cohort",
        grain: "weekly cohort",
        events: ["trial_started", "first_invoice_paid"],
        fields: [{ name: "user_id", desc: "unique user identifier" }, { name: "signup_date", desc: "date of KYC completion" }, { name: "first_payment_date", desc: "date of first invoice payment" }, { name: "plan_selected", desc: "free | core | pro | elite" }, { name: "acquisition_channel", desc: "organic | paid_social | paid_search | referral | partner" }, { name: "country", desc: "user's country of residence" }],
        segmentBy: ["acquisition_channel", "country", "plan_type", "device_type", "account_purpose"],
        watchFor: "Simpson's Paradox: blended rate drops while every segment improves if mix shifts. Always decompose by channel.",
        sql: `-- Activation rate by cohort and channel with Simpson's check
WITH cohorts AS (
  SELECT
    user_id,
    DATE_TRUNC('week', signup_date) AS cohort_week,
    acquisition_channel,
    country,
    CASE WHEN first_invoice_date IS NOT NULL
      AND first_invoice_date <= signup_date + INTERVAL '30 days'
      THEN 1 ELSE 0
    END AS activated
  FROM users
  WHERE signup_date >= CURRENT_DATE - INTERVAL '6 months'
)
SELECT
  cohort_week,
  acquisition_channel,
  COUNT(*) AS users,
  SUM(activated) AS activations,
  ROUND(AVG(activated) * 100, 1) AS activation_rate_pct
FROM cohorts
GROUP BY GROUPING SETS (
  (cohort_week),                           -- blended
  (cohort_week, acquisition_channel),      -- by channel
  (cohort_week, country)                   -- by country
)
ORDER BY cohort_week, acquisition_channel NULLS FIRST`,
      },
      {
        name: "Trial Conversion Timing",
        definition: "Distribution of WHEN in the trial users convert. Answers: do users decide early or wait until day 30?",
        formula: "Histogram of days_to_convert for converting users",
        grain: "per user",
        events: ["trial_started", "trial_converted", "plan_selected"],
        fields: [{ name: "user_id", desc: "unique user identifier" }, { name: "trial_start", desc: "date trial began" }, { name: "conversion_date", desc: "date of first invoice payment" }, { name: "days_to_convert", desc: "days from trial start to first payment" }, { name: "features_used_count", desc: "count of distinct features used in trial" }],
        segmentBy: ["plan_selected", "features_used_count", "acquisition_channel"],
        watchFor: "If most conversions happen on day 1-3 or day 28-30, the middle of the trial is dead time. Optimize nudges for the decision windows.",
        sql: `-- When do users convert during trial?
SELECT
  days_to_convert,
  COUNT(*) AS users,
  SUM(COUNT(*)) OVER (ORDER BY days_to_convert) AS cumulative,
  ROUND(SUM(COUNT(*)) OVER (ORDER BY days_to_convert)::FLOAT /
    SUM(COUNT(*)) OVER () * 100, 1) AS cum_pct
FROM (
  SELECT
    user_id,
    DATEDIFF('day', trial_start_date, first_invoice_date) AS days_to_convert
  FROM users
  WHERE first_invoice_date IS NOT NULL
    AND first_invoice_date <= trial_start_date + INTERVAL '30 days'
) t
GROUP BY 1
ORDER BY 1`,
      },
    ],
  },
  "Retention & Churn": {
    color: "#E94560",
    icon: "📉",
    metrics: [
      {
        name: "Cohort Retention Matrix",
        definition: "Classic MxN retention heatmap. Rows = signup cohort, columns = months since activation. Each cell = % still paying.",
        formula: "COUNT(paid_month_N) / COUNT(cohort_size) per cell",
        grain: "monthly cohort",
        events: ["first_invoice_paid", "invoice_paid", "plan_cancelled"],
        fields: [{ name: "user_id", desc: "unique user identifier" }, { name: "cohort_month", desc: "month of first invoice payment" }, { name: "months_since_activation", desc: "months since first payment (0, 1, 2...)" }, { name: "is_retained", desc: "TRUE if still paying in month N" }],
        segmentBy: ["acquisition_channel", "plan_type", "country", "feature_breadth", "primary_bank_score_bucket"],
        watchFor: "Shape matters more than individual numbers. Steep early drop = onboarding. Gradual late = value erosion. Plateau = healthy base.",
        sql: `-- Cohort retention matrix
WITH cohorts AS (
  SELECT
    user_id,
    DATE_TRUNC('month', first_invoice_date) AS cohort_month
  FROM users
  WHERE first_invoice_date IS NOT NULL
),
months AS (
  SELECT
    c.user_id,
    c.cohort_month,
    DATE_TRUNC('month', i.invoice_date) AS active_month,
    DATEDIFF('month', c.cohort_month, DATE_TRUNC('month', i.invoice_date)) AS month_n
  FROM cohorts c
  JOIN invoices i ON c.user_id = i.user_id AND i.status = 'paid'
)
SELECT
  cohort_month,
  month_n,
  COUNT(DISTINCT user_id) AS retained,
  FIRST_VALUE(COUNT(DISTINCT user_id)) OVER (
    PARTITION BY cohort_month ORDER BY month_n
  ) AS cohort_size,
  ROUND(COUNT(DISTINCT user_id)::FLOAT /
    FIRST_VALUE(COUNT(DISTINCT user_id)) OVER (
      PARTITION BY cohort_month ORDER BY month_n
    ) * 100, 1) AS retention_pct
FROM months
GROUP BY cohort_month, month_n
ORDER BY cohort_month, month_n`,
      },
      {
        name: "Churn Prediction Signals",
        definition: "Leading indicators measured 2-4 weeks before churn: declining session frequency, declining txn count, balance trending to zero, late invoice payment, support tickets.",
        formula: "Compare user behavior in week W vs week W-4. Flag users with significant decline.",
        grain: "weekly per user",
        events: ["app_opened", "card_payment_completed", "invoice_paid", "invoice_failed", "support_ticket_opened"],
        fields: [{ name: "user_id", desc: "unique user identifier" }, { name: "week", desc: "calendar week (Mon-Sun)" }, { name: "sessions_this_week", desc: "app opens this week" }, { name: "sessions_4w_ago", desc: "app opens 4 weeks ago" }, { name: "txns_this_week", desc: "transactions this week" }, { name: "txns_4w_ago", desc: "transactions 4 weeks ago" }, { name: "balance_trend", desc: "€ balance change over recent weeks" }, { name: "invoice_late", desc: "TRUE if latest invoice unpaid past due date" }],
        segmentBy: ["plan_type", "tenure_months", "primary_bank_score"],
        watchFor: "The best predictor is often the simplest: users who stop opening the app for 14+ days churn at 80%+ rate.",
        sql: `-- Churn signal detection: compare this week vs 4 weeks ago
WITH weekly_activity AS (
  SELECT
    user_id,
    DATE_TRUNC('week', event_date) AS week,
    COUNT(*) FILTER (WHERE event_type = 'app_opened') AS sessions,
    COUNT(*) FILTER (WHERE event_type IN ('card_payment','online_payment')) AS txns,
    MAX(CASE WHEN event_type = 'balance_snapshot' THEN balance END) AS balance
  FROM events
  GROUP BY 1, 2
),
with_comparison AS (
  SELECT *,
    LAG(sessions, 4) OVER (PARTITION BY user_id ORDER BY week) AS sessions_4w_ago,
    LAG(txns, 4) OVER (PARTITION BY user_id ORDER BY week) AS txns_4w_ago,
    LAG(balance, 4) OVER (PARTITION BY user_id ORDER BY week) AS balance_4w_ago,
    CASE
      WHEN sessions = 0 AND LAG(sessions, 1) OVER (PARTITION BY user_id ORDER BY week) = 0
      THEN 1 ELSE 0
    END AS inactive_2_weeks
  FROM weekly_activity
)
SELECT *,
  CASE
    WHEN sessions_4w_ago > 0 THEN ROUND((sessions - sessions_4w_ago)::FLOAT / sessions_4w_ago * 100, 0)
    ELSE NULL
  END AS session_change_pct,
  CASE
    WHEN balance_4w_ago > 0 THEN ROUND((balance - balance_4w_ago)::FLOAT / balance_4w_ago * 100, 0)
    ELSE NULL
  END AS balance_change_pct,
  CASE
    WHEN inactive_2_weeks = 1 OR (sessions_4w_ago > 3 AND sessions <= 1) OR balance < 5
    THEN 'high_risk'
    WHEN sessions < sessions_4w_ago * 0.5 OR balance < balance_4w_ago * 0.3
    THEN 'medium_risk'
    ELSE 'low_risk'
  END AS churn_risk
FROM with_comparison
WHERE week = DATE_TRUNC('week', CURRENT_DATE) - INTERVAL '1 week'`,
      },
      {
        name: "Churn Rate (Voluntary vs Involuntary)",
        definition: "Separate cancel (voluntary) from failed payment (involuntary). Different causes, different solutions.",
        formula: "COUNT(churned) / COUNT(active_start) per month, split by type",
        grain: "monthly",
        events: ["plan_cancelled", "invoice_failed", "invoice_retry", "pack_member_left"],
        fields: [{ name: "user_id", desc: "unique user identifier" }, { name: "churn_date", desc: "date of cancellation or last failed payment" }, { name: "churn_type", desc: "voluntary (cancel) | involuntary (failed payment)" }, { name: "months_as_customer", desc: "total months since activation" }, { name: "plan_at_churn", desc: "plan when user left" }, { name: "last_activity_date", desc: "most recent app or transaction event" }],
        segmentBy: ["churn_type", "plan_type", "country", "tenure_months"],
        watchFor: "Involuntary churn (failed payment) is often recoverable with retry logic and dunning emails. Voluntary is a product problem.",
        sql: `-- Churn rate split by voluntary vs involuntary
WITH monthly_status AS (
  SELECT
    user_id,
    DATE_TRUNC('month', event_date) AS month,
    MAX(CASE WHEN event_type = 'plan_cancelled' THEN 1 ELSE 0 END) AS voluntary_churn,
    MAX(CASE WHEN event_type = 'invoice_failed'
      AND user_id NOT IN (
        SELECT user_id FROM events
        WHERE event_type = 'invoice_paid'
          AND DATE_TRUNC('month', event_date) = DATE_TRUNC('month', e.event_date)
      ) THEN 1 ELSE 0 END) AS involuntary_churn
  FROM events e
  WHERE event_type IN ('plan_cancelled','invoice_failed','invoice_paid')
  GROUP BY 1, 2
),
active_base AS (
  SELECT month, COUNT(DISTINCT user_id) AS active_start
  FROM subscribers GROUP BY 1
)
SELECT
  ms.month,
  a.active_start,
  SUM(ms.voluntary_churn) AS voluntary_churns,
  SUM(ms.involuntary_churn) AS involuntary_churns,
  ROUND(SUM(ms.voluntary_churn)::FLOAT / a.active_start * 100, 2) AS voluntary_rate,
  ROUND(SUM(ms.involuntary_churn)::FLOAT / a.active_start * 100, 2) AS involuntary_rate
FROM monthly_status ms
JOIN active_base a ON ms.month = a.month
GROUP BY 1, 2`,
      },
      {
        name: "Net Revenue Retention (NRR)",
        definition: "Revenue from an existing cohort in month N vs month 0. Includes upgrades, downgrades, churn. NRR > 100% = expansion beats churn.",
        formula: "(revenue_month_N from cohort) / (revenue_month_0) * 100",
        grain: "monthly cohort",
        events: ["invoice_paid", "plan_upgraded", "plan_downgraded", "plan_cancelled"],
        fields: [{ name: "cohort_month", desc: "month of first invoice payment" }, { name: "month_n", desc: "months since cohort activation (0, 1, 2...)" }, { name: "revenue", desc: "" }, { name: "new_mrr", desc: "€ from first-time payers this month" }, { name: "expansion_mrr", desc: "€ from plan upgrades" }, { name: "contraction_mrr", desc: "€ lost from downgrades" }, { name: "churned_mrr", desc: "€ lost from cancellations" }],
        segmentBy: ["cohort_month", "initial_plan", "country"],
        watchFor: "NRR > 100% means growth from existing users alone. < 100% means you need new users just to stay flat.",
        sql: `-- MRR waterfall: new + expansion - contraction - churn
WITH mrr_by_user AS (
  SELECT
    user_id,
    DATE_TRUNC('month', invoice_date) AS month,
    SUM(amount) AS mrr,
    LAG(SUM(amount)) OVER (PARTITION BY user_id ORDER BY DATE_TRUNC('month', invoice_date)) AS prev_mrr
  FROM invoices WHERE status = 'paid'
  GROUP BY 1, 2
)
SELECT
  month,
  SUM(CASE WHEN prev_mrr IS NULL THEN mrr ELSE 0 END) AS new_mrr,
  SUM(CASE WHEN prev_mrr IS NOT NULL AND mrr > prev_mrr THEN mrr - prev_mrr ELSE 0 END) AS expansion,
  SUM(CASE WHEN prev_mrr IS NOT NULL AND mrr < prev_mrr AND mrr > 0 THEN prev_mrr - mrr ELSE 0 END) AS contraction,
  SUM(CASE WHEN prev_mrr IS NOT NULL AND mrr = 0 THEN prev_mrr ELSE 0 END) AS churned,
  SUM(mrr) AS total_mrr
FROM mrr_by_user
GROUP BY 1
ORDER BY 1`,
      },
    ],
  },
  "Engagement Metrics": {
    color: "#27AE60",
    icon: "📊",
    metrics: [
      {
        name: "WAU (Weekly Active Card Payers)",
        definition: "Unique users with >= 1 card payment (POS, online, contactless) per Mon-Sun week. THE core engagement metric from your case study.",
        formula: "COUNT(DISTINCT user_id) per week WHERE payment_type = card",
        grain: "weekly",
        events: ["card_payment_completed", "online_payment_completed", "contactless_payment"],
        fields: [{ name: "user_id", desc: "unique user identifier" }, { name: "transaction_date_cet", desc: "payment timestamp in CET timezone" }, { name: "payment_method", desc: "card | online | contactless | transfer" }, { name: "amount", desc: "€ transaction value" }, { name: "merchant_category_code", desc: "MCC: 4-digit merchant classification" }],
        segmentBy: ["country", "plan_type", "acquisition_channel", "tenure_months"],
        watchFor: "Timezone! A Sunday 23:30 CET payment is Monday 00:30 UTC. Always convert to CET for week boundaries. Exclude crypto/subscription txns.",
        sql: `-- WAU with timezone handling and trend
SELECT
  DATE_TRUNC('week',
    CONVERT_TIMEZONE('UTC', 'Europe/Amsterdam', txn_timestamp)
  ) AS week_start_cet,
  COUNT(DISTINCT user_id) AS wau,
  LAG(COUNT(DISTINCT user_id)) OVER (ORDER BY DATE_TRUNC('week',
    CONVERT_TIMEZONE('UTC', 'Europe/Amsterdam', txn_timestamp)
  )) AS prev_wau,
  ROUND(
    (COUNT(DISTINCT user_id) - LAG(COUNT(DISTINCT user_id)) OVER (ORDER BY DATE_TRUNC('week',
      CONVERT_TIMEZONE('UTC', 'Europe/Amsterdam', txn_timestamp)
    )))::FLOAT / NULLIF(LAG(COUNT(DISTINCT user_id)) OVER (ORDER BY DATE_TRUNC('week',
      CONVERT_TIMEZONE('UTC', 'Europe/Amsterdam', txn_timestamp)
    )), 0) * 100, 1
  ) AS wow_change_pct
FROM transactions
WHERE txn_type IN ('card_payment','online_payment','contactless')
  AND user_id NOT IN (SELECT id FROM internal_accounts)
GROUP BY 1
ORDER BY 1`,
      },
      {
        name: "Refractive Stickiness",
        definition: "Instead of one DAU/MAU ratio, compute stickiness per behavioral dimension: payment stickiness, savings stickiness, investment stickiness, app stickiness. A user can be sticky on savings but not on payments.",
        formula: "Per dimension: days_active_in_dimension / days_in_month",
        grain: "monthly per user per dimension",
        events: ["card_payment_completed", "savings_deposit", "crypto_buy", "stock_buy", "app_opened", "finn_query_sent"],
        fields: [{ name: "user_id", desc: "unique user identifier" }, { name: "month", desc: "calendar month (YYYY-MM)" }, { name: "dimension", desc: "behavioral axis: payments|savings|investing|app_usage|transfers" }, { name: "days_active", desc: "days with at least 1 event in dimension" }, { name: "stickiness_ratio", desc: "active_days / days_in_month (0-1)" }],
        segmentBy: ["plan_type", "tenure_months", "primary_feature"],
        watchFor: "Overall DAU/MAU hides the story. A user who opens the app daily to check balance but never pays is 'sticky' but not 'engaged' in the revenue sense.",
        sql: `-- Refractive stickiness: per dimension per user
WITH daily_dimensions AS (
  SELECT
    user_id,
    DATE_TRUNC('month', event_date) AS month,
    event_date::DATE AS day,
    CASE
      WHEN event_type IN ('card_payment','online_payment','contactless') THEN 'payments'
      WHEN event_type IN ('savings_deposit','savings_withdrawal','roundup') THEN 'savings'
      WHEN event_type IN ('crypto_buy','crypto_sell','stock_buy','stock_sell') THEN 'investing'
      WHEN event_type = 'app_opened' THEN 'app_usage'
      WHEN event_type IN ('sepa_transfer_sent','sepa_transfer_received') THEN 'transfers'
    END AS dimension
  FROM events
  WHERE event_type IN (
    'card_payment','online_payment','contactless',
    'savings_deposit','savings_withdrawal','roundup',
    'crypto_buy','crypto_sell','stock_buy','stock_sell',
    'app_opened','sepa_transfer_sent','sepa_transfer_received'
  )
),
dimension_days AS (
  SELECT
    user_id, month, dimension,
    COUNT(DISTINCT day) AS active_days,
    EXTRACT(DAY FROM (month + INTERVAL '1 month' - month)) AS days_in_month
  FROM daily_dimensions
  WHERE dimension IS NOT NULL
  GROUP BY 1, 2, 3
)
SELECT *,
  ROUND(active_days::FLOAT / days_in_month, 3) AS stickiness,
  RANK() OVER (PARTITION BY user_id, month ORDER BY active_days DESC) AS dimension_rank
FROM dimension_days`,
      },
      {
        name: "Transaction Velocity",
        definition: "Transactions per active week per user, split by direction (inbound vs outbound). Users who only receive but never spend are at churn risk — bunq isn't their primary spend account.",
        formula: "COUNT(txns) / COUNT(active_weeks), segmented by direction",
        grain: "weekly per user",
        events: ["card_payment_completed", "online_payment_completed", "sepa_transfer_sent", "sepa_transfer_received"],
        fields: [{ name: "user_id", desc: "unique user identifier" }, { name: "week", desc: "calendar week (Mon-Sun)" }, { name: "outbound_txns", desc: "count of money-out transactions" }, { name: "inbound_txns", desc: "count of money-in transactions" }, { name: "outbound_amount", desc: "€ total sent/spent" }, { name: "inbound_amount", desc: "€ total received" }, { name: "net_flow", desc: "€ inbound - outbound (+ = accumulating)" }],
        segmentBy: ["plan_type", "country", "tenure_months"],
        watchFor: "Net flow direction matters. Consistently negative net flow = money leaving bunq. Positive = money concentrating at bunq (good).",
        sql: `-- Transaction velocity with directional flow
SELECT
  user_id,
  DATE_TRUNC('week', txn_date) AS week,
  COUNT(*) FILTER (WHERE direction = 'out') AS outbound_txns,
  COUNT(*) FILTER (WHERE direction = 'in') AS inbound_txns,
  SUM(amount) FILTER (WHERE direction = 'out') AS outbound_amount,
  SUM(amount) FILTER (WHERE direction = 'in') AS inbound_amount,
  SUM(amount) FILTER (WHERE direction = 'in') - SUM(amount) FILTER (WHERE direction = 'out') AS net_flow,
  CASE
    WHEN SUM(amount) FILTER (WHERE direction = 'in') > SUM(amount) FILTER (WHERE direction = 'out') * 1.5
    THEN 'accumulating'
    WHEN SUM(amount) FILTER (WHERE direction = 'out') > SUM(amount) FILTER (WHERE direction = 'in') * 1.5
    THEN 'draining'
    ELSE 'balanced'
  END AS flow_pattern
FROM transactions
GROUP BY 1, 2`,
      },
    ],
  },
  "Revenue & Unit Economics": {
    color: "#8E44AD",
    icon: "💰",
    metrics: [
      {
        name: "ARPU (decomposed)",
        definition: "Revenue per user broken into components: subscription, FX fees, trading fees, top-up fees, interest margin. Reveals which revenue streams matter by segment.",
        formula: "SUM(revenue_component) / COUNT(active_users) per component",
        grain: "monthly",
        events: ["invoice_paid", "fx_payment_completed", "crypto_buy", "stock_buy", "topup_completed"],
        fields: [{ name: "user_id", desc: "unique user identifier" }, { name: "month", desc: "calendar month (YYYY-MM)" }, { name: "subscription_rev", desc: "€ from plan fees" }, { name: "fx_fee_rev", desc: "€ from FX fees" }, { name: "trading_fee_rev", desc: "€ from trading fees" }, { name: "topup_fee_rev", desc: "€ from top-up fees" }, { name: "interest_margin_rev", desc: "€ earned on deposits minus interest paid" }, { name: "total_arpu", desc: "€ total revenue per user" }],
        segmentBy: ["plan_type", "country", "tenure_months", "wealth_profile"],
        watchFor: "Free plan users generate zero subscription but may generate significant interest margin (deposits) and trading fees. Don't ignore them.",
        sql: `-- Decomposed ARPU by revenue stream
SELECT
  DATE_TRUNC('month', event_date) AS month,
  COUNT(DISTINCT user_id) AS active_users,
  SUM(CASE WHEN rev_type = 'subscription' THEN amount ELSE 0 END) / COUNT(DISTINCT user_id) AS arpu_subscription,
  SUM(CASE WHEN rev_type = 'fx_fee' THEN amount ELSE 0 END) / COUNT(DISTINCT user_id) AS arpu_fx,
  SUM(CASE WHEN rev_type = 'trading_fee' THEN amount ELSE 0 END) / COUNT(DISTINCT user_id) AS arpu_trading,
  SUM(CASE WHEN rev_type = 'topup_fee' THEN amount ELSE 0 END) / COUNT(DISTINCT user_id) AS arpu_topup,
  SUM(amount) / COUNT(DISTINCT user_id) AS arpu_total
FROM revenue_events
GROUP BY 1`,
      },
      {
        name: "LTV by Acquisition Channel",
        definition: "Projected lifetime value per user segmented by how they were acquired. Combines retention curve with ARPU to project total revenue.",
        formula: "SUM(revenue_to_date) extrapolated by retention curve",
        grain: "per cohort per channel",
        events: ["first_invoice_paid", "invoice_paid", "plan_cancelled"],
        fields: [{ name: "user_id", desc: "unique user identifier" }, { name: "cohort", desc: "" }, { name: "channel", desc: "acquisition source" }, { name: "cumulative_revenue", desc: "€ running total of revenue from user" }, { name: "months_active", desc: "total months with paid invoice" }, { name: "projected_ltv", desc: "€ estimated total lifetime revenue" }],
        segmentBy: ["acquisition_channel", "country", "initial_plan"],
        watchFor: "LTV/CAC > 3x per channel. A channel with low activation but very high LTV per activated user might still be profitable.",
        sql: `-- LTV buildup curve by channel
WITH user_revenue AS (
  SELECT
    u.user_id,
    u.acquisition_channel,
    DATE_TRUNC('month', u.first_invoice_date) AS cohort,
    DATEDIFF('month', u.first_invoice_date, i.invoice_date) AS month_n,
    SUM(i.amount) AS month_revenue
  FROM users u
  JOIN invoices i ON u.user_id = i.user_id AND i.status = 'paid'
  GROUP BY 1, 2, 3, 4
)
SELECT
  acquisition_channel,
  month_n,
  COUNT(DISTINCT user_id) AS users,
  AVG(month_revenue) AS avg_monthly_rev,
  SUM(AVG(month_revenue)) OVER (
    PARTITION BY acquisition_channel ORDER BY month_n
  ) AS cumulative_ltv
FROM user_revenue
GROUP BY 1, 2
ORDER BY 1, 2`,
      },
      {
        name: "Breakeven Period",
        definition: "Months until cumulative revenue from a user exceeds acquisition cost. The faster the breakeven, the more efficient the growth.",
        formula: "MIN(month_n) WHERE cumulative_revenue >= CAC",
        grain: "per channel",
        events: ["first_invoice_paid", "invoice_paid"],
        fields: [{ name: "channel", desc: "acquisition source" }, { name: "cac", desc: "€ customer acquisition cost" }, { name: "cumulative_revenue_month_n", desc: "" }, { name: "payback_month", desc: "month when cumulative revenue >= CAC" }],
        segmentBy: ["channel", "country", "plan_type"],
        watchFor: "Payback > 12 months is risky for a subscription business. If payback is 3 months but retention curve plateaus at month 2, you're losing money.",
        sql: `-- CAC payback period by channel
WITH channel_economics AS (
  SELECT
    acquisition_channel,
    SUM(marketing_spend) / NULLIF(COUNT(DISTINCT CASE WHEN activated THEN user_id END), 0) AS cac
  FROM acquisition_data
  GROUP BY 1
),
ltv_curve AS (
  -- (reuse LTV query above)
  SELECT acquisition_channel, month_n, cumulative_ltv
  FROM ltv_by_channel
)
SELECT
  l.acquisition_channel,
  c.cac,
  MIN(l.month_n) FILTER (WHERE l.cumulative_ltv >= c.cac) AS payback_month,
  MAX(l.cumulative_ltv) AS ltv_at_12_months
FROM ltv_curve l
JOIN channel_economics c ON l.acquisition_channel = c.acquisition_channel
WHERE l.month_n <= 12
GROUP BY 1, 2`,
      },
    ],
  },
  "Acquisition Quality": {
    color: "#16A085",
    icon: "📈",
    metrics: [
      {
        name: "Channel Mix & Simpson's Decomposition",
        definition: "Track how the acquisition channel mix changes over time and its impact on blended metrics. This is how you diagnose the activation rate paradox from your case study.",
        formula: "Channel share = signups_channel / signups_total. Blended rate = SUM(channel_rate * channel_share).",
        grain: "weekly",
        events: ["kyc_approved", "first_invoice_paid", "referral_signup"],
        fields: [{ name: "week", desc: "calendar week (Mon-Sun)" }, { name: "channel", desc: "acquisition source" }, { name: "signups", desc: "new user count" }, { name: "activations", desc: "new activated user count" }, { name: "activation_rate", desc: "% of signups who activate" }, { name: "channel_share", desc: "" }, { name: "blended_rate", desc: "overall activation rate across all channels" }],
        segmentBy: ["country"],
        watchFor: "If paid share grows from 20% to 50% and paid activation is 20% vs organic 55%, blended rate drops from 48% to 38% even if BOTH improve slightly.",
        sql: `-- Channel mix decomposition to diagnose Simpson's Paradox
WITH weekly_channels AS (
  SELECT
    DATE_TRUNC('week', signup_date) AS week,
    acquisition_channel,
    COUNT(*) AS signups,
    COUNT(*) FILTER (WHERE activated) AS activations,
    ROUND(AVG(activated::INT) * 100, 1) AS activation_rate
  FROM users
  GROUP BY 1, 2
),
with_shares AS (
  SELECT *,
    ROUND(signups::FLOAT / SUM(signups) OVER (PARTITION BY week) * 100, 1) AS channel_share_pct,
    -- What the blended rate WOULD be if mix hadn't changed (use week 1 mix)
    activation_rate * (
      FIRST_VALUE(signups) OVER (PARTITION BY acquisition_channel ORDER BY week)::FLOAT /
      FIRST_VALUE(SUM(signups) OVER (PARTITION BY week)) OVER (ORDER BY week)
    ) AS rate_at_original_mix
  FROM weekly_channels
)
SELECT
  week,
  acquisition_channel,
  signups,
  activations,
  activation_rate,
  channel_share_pct,
  SUM(activation_rate * channel_share_pct / 100) OVER (PARTITION BY week) AS blended_rate
FROM with_shares
ORDER BY week, acquisition_channel`,
      },
      {
        name: "Cohort Quality Score",
        definition: "Composite: activation_rate (40%) + 30d_retention (30%) + 30d_arpu (30%), normalized so historical avg = 1.0. Alerts when new cohorts are deteriorating.",
        formula: "Weighted z-score normalization per dimension",
        grain: "weekly cohort",
        events: ["kyc_approved", "first_invoice_paid", "invoice_paid", "card_payment_completed"],
        fields: [{ name: "cohort_week", desc: "week of signup" }, { name: "activation_rate", desc: "% of signups who activate" }, { name: "retention_30d", desc: "% still active at day 30" }, { name: "arpu_30d", desc: "€ revenue in first 30 days" }, { name: "quality_score", desc: "composite: activation (40%) + retention (30%) + ARPU (30%), normalized to 1.0" }],
        segmentBy: ["acquisition_channel", "country"],
        watchFor: "Score < 0.8 for two consecutive weeks = early warning. Investigate campaigns and channel mix immediately.",
        sql: `-- Cohort quality scoring
WITH cohort_metrics AS (
  SELECT
    DATE_TRUNC('week', signup_date) AS cohort_week,
    AVG(activated::INT) AS activation_rate,
    AVG(CASE WHEN activated AND retained_30d THEN 1.0 ELSE 0.0 END) AS retention_30d,
    AVG(CASE WHEN activated THEN revenue_30d ELSE 0 END) AS arpu_30d
  FROM users
  WHERE signup_date >= CURRENT_DATE - INTERVAL '6 months'
  GROUP BY 1
),
historical_avg AS (
  SELECT
    AVG(activation_rate) AS avg_act,
    STDDEV(activation_rate) AS std_act,
    AVG(retention_30d) AS avg_ret,
    STDDEV(retention_30d) AS std_ret,
    AVG(arpu_30d) AS avg_arpu,
    STDDEV(arpu_30d) AS std_arpu
  FROM cohort_metrics
)
SELECT
  cm.cohort_week,
  cm.activation_rate,
  cm.retention_30d,
  cm.arpu_30d,
  ROUND(
    0.4 * (cm.activation_rate - h.avg_act) / NULLIF(h.std_act, 0) +
    0.3 * (cm.retention_30d - h.avg_ret) / NULLIF(h.std_ret, 0) +
    0.3 * (cm.arpu_30d - h.avg_arpu) / NULLIF(h.std_arpu, 0)
  + 1.0, 2) AS quality_score
FROM cohort_metrics cm
CROSS JOIN historical_avg h
ORDER BY cm.cohort_week`,
      },
      {
        name: "Viral Coefficient",
        definition: "New activated users generated per active referrer. Coefficient > 1.0 = organic compounding growth.",
        formula: "COUNT(referred_activations) / COUNT(active_referrers)",
        grain: "monthly",
        events: ["referral_link_shared", "referral_signup", "referral_activated"],
        fields: [{ name: "referrer_id", desc: "user who shared referral" }, { name: "referred_count", desc: "users who signed up via referral" }, { name: "activated_count", desc: "referred users who activated" }, { name: "share_context", desc: "app screen where referral was shared" }],
        segmentBy: ["referrer_plan", "referrer_tenure", "share_context"],
        watchFor: "Which share context (home, cards, savings screen) drives highest quality referrals? Optimize placement.",
        sql: `-- Viral coefficient with quality tracking
SELECT
  DATE_TRUNC('month', r.referral_date) AS month,
  COUNT(DISTINCT r.referrer_id) AS active_referrers,
  COUNT(DISTINCT r.referred_id) AS total_referred,
  COUNT(DISTINCT r.referred_id) FILTER (WHERE u.activated) AS activated_referred,
  ROUND(COUNT(DISTINCT r.referred_id) FILTER (WHERE u.activated)::FLOAT /
    NULLIF(COUNT(DISTINCT r.referrer_id), 0), 3) AS viral_coefficient,
  -- Quality: are referred users as good as organic?
  AVG(u.revenue_30d) FILTER (WHERE u.activated) AS referred_arpu_30d
FROM referrals r
JOIN users u ON r.referred_id = u.user_id
GROUP BY 1`,
      },
    ],
  },
  "Banking Economics": {
    color: "#D4AC0D",
    icon: "🏛️",
    metrics: [
      {
        name: "Net Interest Margin (NIM)",
        definition: "The spread between what bunq earns on deposits (lending/investing) and what it pays users in interest. This is the core banking profit engine. bunq pays 1.51% EUR / 3.01% USD-GBP — they need to earn more than that on the other side.",
        formula: "(interest_earned_on_deposits - interest_paid_to_users) / avg_total_deposits",
        grain: "monthly / quarterly",
        events: ["interest_paid", "savings_deposit", "savings_withdrawal", "term_deposit_created"],
        fields: [{ name: "month", desc: "calendar month (YYYY-MM)" }, { name: "total_deposits", desc: "€ total user deposits at bunq" }, { name: "interest_paid_to_users", desc: "€ interest bunq paid out" }, { name: "interest_income", desc: "€ bunq earned on lending/investing deposits" }, { name: "net_interest_income", desc: "€ earned - paid = bunq's margin" }, { name: "nim_pct", desc: "net interest margin as annual %" }],
        segmentBy: ["currency", "product_type (savings vs term vs checking)"],
        watchFor: "If bunq pays 3.01% on USD but only earns 4% on the lending side, NIM is thin at ~1%. Rate environment changes (ECB cuts) can compress this rapidly. Term deposits lock in rates but also lock in cost.",
        sql: `-- Net Interest Margin estimation
-- Note: lending-side income may not be in your data, but deposit cost is
WITH deposit_costs AS (
  SELECT
    DATE_TRUNC('month', event_date) AS month,
    currency,
    SUM(amount) FILTER (WHERE event_type = 'interest_paid') AS interest_paid_out,
    AVG(balance) AS avg_deposit_balance
  FROM (
    SELECT user_id, event_date, event_type, amount, currency, balance
    FROM events
    WHERE event_type IN ('interest_paid', 'balance_snapshot')
  ) t
  GROUP BY 1, 2
)
SELECT
  month,
  currency,
  avg_deposit_balance,
  interest_paid_out,
  ROUND(interest_paid_out / NULLIF(avg_deposit_balance, 0) * 12 * 100, 2) AS annualized_cost_of_deposits_pct,
  -- If you have lending income data:
  -- interest_income - interest_paid_out AS net_interest_income,
  -- (interest_income - interest_paid_out) / avg_deposit_balance * 100 AS nim_pct
  -- Otherwise, this tells you the COST side of NIM
  CASE
    WHEN currency = 'EUR' THEN 1.51
    WHEN currency IN ('USD','GBP') THEN 3.01
    ELSE 0
  END AS stated_interest_rate
FROM deposit_costs
ORDER BY month, currency`,
      },
      {
        name: "Deposit Concentration & Stability",
        definition: "How concentrated are deposits across users? A few whales with €1M+ each vs evenly distributed small balances have very different risk profiles. Also: how stable are deposits month-over-month?",
        formula: "Gini coefficient of balances; monthly deposit retention rate; top-10% share of total deposits",
        grain: "monthly snapshot",
        events: ["savings_deposit", "savings_withdrawal", "topup_completed", "sepa_transfer_received"],
        fields: [{ name: "month", desc: "calendar month (YYYY-MM)" }, { name: "user_id", desc: "unique user identifier" }, { name: "total_balance", desc: "€ all accounts combined" }, { name: "balance_percentile", desc: "user's balance rank (0-100)" }, { name: "top10_share", desc: "% of total deposits held by top 10%" }, { name: "deposit_retention_rate", desc: "% of last month's deposits still present" }, { name: "balance_volatility", desc: "std dev of monthly balance changes" }],
        segmentBy: ["plan_type", "country", "currency", "tenure_months"],
        watchFor: "If top 10% of users hold 80% of deposits, losing a few whales can tank the deposit base. High volatility = users treating bunq as temporary parking, not primary bank.",
        sql: `-- Deposit concentration analysis
WITH user_balances AS (
  SELECT
    user_id,
    DATE_TRUNC('month', snapshot_date) AS month,
    total_balance,
    NTILE(10) OVER (PARTITION BY DATE_TRUNC('month', snapshot_date) ORDER BY total_balance) AS decile,
    PERCENT_RANK() OVER (PARTITION BY DATE_TRUNC('month', snapshot_date) ORDER BY total_balance) AS pct_rank
  FROM balance_snapshots
  WHERE snapshot_date = DATE_TRUNC('month', snapshot_date) + INTERVAL '1 month - 1 day'
),
-- Month-over-month deposit stability per user
stability AS (
  SELECT
    user_id,
    month,
    total_balance,
    LAG(total_balance) OVER (PARTITION BY user_id ORDER BY month) AS prev_balance,
    CASE
      WHEN LAG(total_balance) OVER (PARTITION BY user_id ORDER BY month) > 0
      THEN (total_balance - LAG(total_balance) OVER (PARTITION BY user_id ORDER BY month))
        / LAG(total_balance) OVER (PARTITION BY user_id ORDER BY month)
      ELSE NULL
    END AS balance_change_pct
  FROM user_balances
)
SELECT
  month,
  SUM(total_balance) AS total_deposits,
  SUM(total_balance) FILTER (WHERE decile = 10) AS top_10pct_deposits,
  ROUND(SUM(total_balance) FILTER (WHERE decile = 10) / NULLIF(SUM(total_balance), 0) * 100, 1) AS top10_concentration_pct,
  AVG(total_balance) AS avg_balance,
  MEDIAN(total_balance) AS median_balance,
  -- Stability: what % of last month's deposits are still here?
  ROUND(SUM(LEAST(total_balance, COALESCE(prev_balance, 0))) /
    NULLIF(SUM(prev_balance), 0) * 100, 1) AS deposit_retention_pct,
  -- Volatility
  STDDEV(balance_change_pct) AS balance_volatility
FROM stability
GROUP BY month
ORDER BY month`,
      },
      {
        name: "Credit Card Exposure",
        definition: "Outstanding credit card balances, repayment rates, and days-to-repay. bunq offers credit cards — the risk is users who don't repay. Late repayment incurs interest income for bunq but also credit risk.",
        formula: "Total outstanding balance; repayment rate within billing cycle; avg days to repay; delinquency rate",
        grain: "monthly",
        events: ["card_payment_completed", "invoice_generated", "invoice_paid", "invoice_failed"],
        fields: [{ name: "user_id", desc: "unique user identifier" }, { name: "month", desc: "calendar month (YYYY-MM)" }, { name: "credit_balance", desc: "€ outstanding credit card balance" }, { name: "credit_limit", desc: "€ user's credit card limit" }, { name: "utilization_pct", desc: "credit used / credit limit × 100" }, { name: "days_to_repay", desc: "days from statement to payment" }, { name: "is_delinquent", desc: "TRUE if 30+ days past due" }, { name: "interest_charged", desc: "€ interest on unpaid credit balance" }],
        segmentBy: ["plan_type", "country", "tenure_months", "credit_utilization_bucket"],
        watchFor: "High utilization (>80% of credit limit) combined with late payments is the classic credit risk signal. Also watch for users who only make minimum payments — revenue from interest but growing exposure.",
        sql: `-- Credit card health dashboard
WITH credit_activity AS (
  SELECT
    user_id,
    DATE_TRUNC('month', event_date) AS month,
    SUM(amount) FILTER (WHERE event_type = 'credit_card_charge') AS total_charges,
    SUM(amount) FILTER (WHERE event_type = 'credit_card_payment') AS total_payments,
    MAX(credit_limit) AS credit_limit
  FROM credit_events
  GROUP BY 1, 2
),
repayment AS (
  SELECT
    i.user_id,
    DATE_TRUNC('month', i.due_date) AS month,
    AVG(DATEDIFF('day', i.due_date, p.payment_date)) AS avg_days_to_repay,
    COUNT(*) FILTER (WHERE p.payment_date IS NULL OR p.payment_date > i.due_date + INTERVAL '30 days') AS delinquent_count,
    COUNT(*) AS total_invoices
  FROM credit_invoices i
  LEFT JOIN credit_payments p ON i.invoice_id = p.invoice_id
  GROUP BY 1, 2
)
SELECT
  ca.month,
  COUNT(DISTINCT ca.user_id) AS credit_users,
  SUM(ca.total_charges) AS total_credit_volume,
  SUM(ca.total_charges - ca.total_payments) AS outstanding_balance,
  ROUND(AVG(ca.total_charges / NULLIF(ca.credit_limit, 0)) * 100, 1) AS avg_utilization_pct,
  ROUND(SUM(ca.total_payments) / NULLIF(SUM(ca.total_charges), 0) * 100, 1) AS repayment_rate_pct,
  AVG(r.avg_days_to_repay) AS avg_days_to_repay,
  ROUND(SUM(r.delinquent_count)::FLOAT / NULLIF(SUM(r.total_invoices), 0) * 100, 2) AS delinquency_rate_pct
FROM credit_activity ca
LEFT JOIN repayment r ON ca.user_id = r.user_id AND ca.month = r.month
GROUP BY 1
ORDER BY 1`,
      },
      {
        name: "Fee Revenue Mix",
        definition: "Breakdown of all non-subscription revenue: FX fees, trading commissions (crypto + stocks), top-up fees, ATM fees, SWIFT fees, credit card interest. Shows which revenue streams are growing and which are at risk.",
        formula: "SUM(fee) per fee_type per month, with trend",
        grain: "monthly",
        events: ["fx_payment_completed", "crypto_buy", "crypto_sell", "stock_buy", "stock_sell", "topup_completed", "swift_transfer_sent", "atm_withdrawal"],
        fields: [{ name: "month", desc: "calendar month (YYYY-MM)" }, { name: "fee_type", desc: "fx_fees | crypto_fees | stock_fees | topup_fees | swift_fees | atm_fees | credit_interest" }, { name: "total_fee_revenue", desc: "€ total fees collected" }, { name: "transaction_count", desc: "total transactions in period" }, { name: "avg_fee_per_txn", desc: "€ average fee per transaction" }, { name: "mom_change_pct", desc: "month-over-month % change" }],
        segmentBy: ["fee_type", "plan_type", "country"],
        watchFor: "Plan discounts erode fee revenue: Elite gets 50% off stock fees, 75% off crypto. If Elite grows as a share, fee revenue per txn drops. Is subscription revenue compensating?",
        sql: `-- Fee revenue decomposition with trend
WITH fees AS (
  SELECT
    DATE_TRUNC('month', event_date) AS month,
    CASE
      WHEN event_type = 'fx_payment' AND fee > 0 THEN 'fx_fees'
      WHEN event_type IN ('crypto_buy','crypto_sell') THEN 'crypto_fees'
      WHEN event_type IN ('stock_buy','stock_sell') THEN 'stock_fees'
      WHEN event_type = 'topup' AND fee > 0 THEN 'topup_fees'
      WHEN event_type = 'swift_transfer' THEN 'swift_fees'
      WHEN event_type = 'atm_withdrawal' AND fee > 0 THEN 'atm_fees'
      WHEN event_type = 'credit_interest_charged' THEN 'credit_interest'
    END AS fee_type,
    SUM(fee) AS total_revenue,
    COUNT(*) AS txn_count,
    AVG(fee) AS avg_fee
  FROM transactions
  WHERE fee > 0
  GROUP BY 1, 2
)
SELECT *,
  LAG(total_revenue) OVER (PARTITION BY fee_type ORDER BY month) AS prev_month_rev,
  ROUND(
    (total_revenue - LAG(total_revenue) OVER (PARTITION BY fee_type ORDER BY month))
    / NULLIF(LAG(total_revenue) OVER (PARTITION BY fee_type ORDER BY month), 0) * 100, 1
  ) AS mom_change_pct
FROM fees
WHERE fee_type IS NOT NULL
ORDER BY month, total_revenue DESC`,
      },
      {
        name: "Cost of Funds by Product",
        definition: "What does each savings/deposit product actually cost bunq? Term deposits have fixed rates, savings accounts have variable rates, checking accounts cost nearly nothing. This determines which products to promote.",
        formula: "SUM(interest_paid) / AVG(balance) per product, annualized",
        grain: "monthly",
        events: ["interest_paid", "term_deposit_created", "term_deposit_matured"],
        fields: [{ name: "month", desc: "calendar month (YYYY-MM)" }, { name: "product_type", desc: "checking | savings_eur | savings_usd | savings_gbp | term_deposit" }, { name: "avg_balance", desc: "€ mean balance in period" }, { name: "interest_paid", desc: "" }, { name: "annualized_cost_pct", desc: "interest cost as annual % of balance" }, { name: "user_count", desc: "number of users" }],
        segmentBy: ["product_type", "currency", "plan_type"],
        watchFor: "Term deposits lock in a rate — if market rates drop, bunq is stuck paying the old rate. Savings accounts are variable and can be adjusted. Checking account balances are essentially free funding.",
        sql: `-- Cost of funds by product
SELECT
  DATE_TRUNC('month', snapshot_date) AS month,
  product_type,
  currency,
  COUNT(DISTINCT user_id) AS users,
  AVG(balance) AS avg_balance_per_user,
  SUM(balance) AS total_balance,
  SUM(interest_paid) AS total_interest_paid,
  ROUND(SUM(interest_paid) / NULLIF(AVG(SUM(balance)) OVER (PARTITION BY product_type, currency), 0)
    * 12 * 100, 2) AS annualized_cost_pct,
  CASE product_type
    WHEN 'checking' THEN 'near_zero'
    WHEN 'savings_eur' THEN '1.51% variable'
    WHEN 'savings_usd' THEN '3.01% variable'
    WHEN 'savings_gbp' THEN '3.01% variable'
    WHEN 'term_deposit' THEN 'fixed at creation'
  END AS rate_type
FROM product_balances
GROUP BY 1, 2, 3
ORDER BY annualized_cost_pct DESC`,
      },
      {
        name: "Liquidity & Fund Flow",
        definition: "Net money flow in and out of bunq: total deposits in vs total withdrawals + payments out. A healthy bank has net positive flow (more money coming in than leaving). Tracks whether bunq is accumulating or losing deposits.",
        formula: "SUM(inflows) - SUM(outflows) per period",
        grain: "daily / weekly",
        events: ["topup_completed", "sepa_transfer_received", "sepa_transfer_sent", "card_payment_completed", "savings_withdrawal", "atm_withdrawal"],
        fields: [{ name: "date", desc: "calendar date" }, { name: "total_inflow", desc: "€ all money entering bunq" }, { name: "total_outflow", desc: "€ all money leaving bunq" }, { name: "net_flow", desc: "€ inbound - outbound (+ = accumulating)" }, { name: "cumulative_net_flow", desc: "€ running total of net flow since start" }, { name: "flow_trend", desc: "accumulating | draining | stable" }],
        segmentBy: ["flow_type", "country"],
        watchFor: "Sustained net negative flow = users moving money out of bunq. Could signal competitive pressure (Revolut promo), loss of confidence, or seasonal effects (holiday spending). Check weekly trend, not daily noise.",
        sql: `-- Daily fund flow: money in vs money out
WITH daily_flows AS (
  SELECT
    event_date::DATE AS day,
    SUM(amount) FILTER (WHERE event_type IN ('topup_completed','sepa_in','interest_paid','referral_reward')) AS inflow,
    SUM(amount) FILTER (WHERE event_type IN ('card_payment','online_payment','sepa_out','atm_withdrawal','crypto_buy','stock_buy')) AS outflow
  FROM transactions
  GROUP BY 1
)
SELECT
  day,
  COALESCE(inflow, 0) AS inflow,
  COALESCE(outflow, 0) AS outflow,
  COALESCE(inflow, 0) - COALESCE(outflow, 0) AS net_flow,
  SUM(COALESCE(inflow, 0) - COALESCE(outflow, 0)) OVER (ORDER BY day) AS cumulative_net_flow,
  -- 7-day rolling average for trend
  AVG(COALESCE(inflow, 0) - COALESCE(outflow, 0)) OVER (
    ORDER BY day ROWS BETWEEN 6 PRECEDING AND CURRENT ROW
  ) AS rolling_7d_net_flow
FROM daily_flows
ORDER BY day`,
      },
    ],
  },
};

export default function BunqMoodboard() {
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedFeature, setSelectedFeature] = useState(null);
  const [view, setView] = useState("board");
  const [selectedMetricCat, setSelectedMetricCat] = useState(null);
  const [selectedMetric, setSelectedMetric] = useState(null);

  const categories = Object.entries(FEATURES);

  const handleFeatureClick = (catKey, feature) => {
    if (selectedFeature?.name === feature.name && selectedCategory === catKey) {
      setSelectedFeature(null);
      setSelectedCategory(null);
    } else {
      setSelectedCategory(catKey);
      setSelectedFeature(feature);
    }
  };

  // Count totals
  const totalFeatures = categories.reduce((sum, [, cat]) => sum + cat.features.length, 0);
  const totalEvents = categories.reduce(
    (sum, [, cat]) => sum + cat.features.reduce((s, f) => s + f.events.length, 0), 0
  );
  const totalFields = categories.reduce(
    (sum, [, cat]) => sum + cat.features.reduce((s, f) => s + f.fields.length, 0), 0
  );

  return (
    <div style={{
      fontFamily: "'DM Sans', 'Helvetica Neue', sans-serif",
      background: "#0D1117",
      color: "#E6EDF3",
      minHeight: "100vh",
      padding: "24px",
    }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />

      {/* Header */}
      <div style={{ marginBottom: 32, borderBottom: "1px solid #21262D", paddingBottom: 24 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
          <div style={{
            background: "linear-gradient(135deg, #E94560, #8E44AD)",
            borderRadius: 8,
            width: 36,
            height: 36,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 18,
          }}>b</div>
          <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700, letterSpacing: "-0.02em" }}>
            bunq Feature Dissection Board
          </h1>
        </div>
        <p style={{ margin: "8px 0 16px", color: "#8B949E", fontSize: 13 }}>
          Product Analytics Intern — Get Shit Done Day Reference
        </p>

        {/* View toggle */}
        <div style={{ display: "flex", gap: 4, marginBottom: 16, background: "#161B22", borderRadius: 8, padding: 3, width: "fit-content" }}>
          {[
            { key: "board", label: "Features" },
            { key: "metrics", label: "Metrics" },
            { key: "flow", label: "Money Flow" },
          ].map(tab => (
            <button key={tab.key} onClick={() => { setView(tab.key); setSelectedFeature(null); setSelectedCategory(null); setSelectedMetric(null); setSelectedMetricCat(null); }}
              style={{
                padding: "6px 16px", borderRadius: 6, border: "none", cursor: "pointer", fontSize: 12, fontWeight: 600,
                background: view === tab.key ? "#E94560" : "transparent",
                color: view === tab.key ? "#fff" : "#8B949E",
                transition: "all 0.15s ease",
              }}>{tab.label}</button>
          ))}
        </div>

        <div style={{ display: "flex", gap: 24, fontSize: 12, color: "#8B949E" }}>
          <span><strong style={{ color: "#E6EDF3" }}>{categories.length}</strong> categories</span>
          <span><strong style={{ color: "#E6EDF3" }}>{totalFeatures}</strong> features</span>
          <span><strong style={{ color: "#E6EDF3" }}>{totalEvents}</strong> events</span>
          <span><strong style={{ color: "#E6EDF3" }}>{totalFields}</strong> data fields</span>
        </div>

        {/* Event type legend */}
        <div style={{ display: "flex", gap: 12, marginTop: 16, flexWrap: "wrap" }}>
          {Object.entries(EVENT_TYPE_COLORS).map(([type, style]) => (
            <div key={type} style={{
              display: "flex", alignItems: "center", gap: 6,
              padding: "4px 10px", borderRadius: 12,
              background: "#161B22", border: "1px solid #21262D",
              fontSize: 11,
            }}>
              <div style={{
                width: 8, height: 8, borderRadius: "50%",
                background: style.text,
              }} />
              <span style={{ color: "#8B949E" }}>{style.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Board */}
      {view === "board" && <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
        {/* Category columns */}
        <div style={{
          flex: selectedFeature ? "0 0 55%" : "1 1 100%",
          display: "grid",
          gridTemplateColumns: selectedFeature ? "1fr 1fr" : "repeat(4, 1fr)",
          gap: 12,
          transition: "all 0.3s ease",
        }}>
          {categories.map(([catKey, cat]) => (
            <div key={catKey} style={{
              background: "#161B22",
              borderRadius: 12,
              border: `1px solid ${selectedCategory === catKey ? cat.color : "#21262D"}`,
              overflow: "hidden",
              transition: "border-color 0.2s ease",
            }}>
              {/* Category header */}
              <div style={{
                padding: "12px 14px",
                borderBottom: "1px solid #21262D",
                display: "flex",
                alignItems: "center",
                gap: 8,
                background: `${cat.color}10`,
              }}>
                <span style={{ fontSize: 18 }}>{cat.icon}</span>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: cat.color }}>{catKey}</div>
                  <div style={{ fontSize: 11, color: "#8B949E" }}>{cat.features.length} features</div>
                </div>
              </div>

              {/* Features */}
              <div style={{ padding: 8 }}>
                {cat.features.map((feature) => {
                  const isSelected = selectedFeature?.name === feature.name && selectedCategory === catKey;
                  return (
                    <div
                      key={feature.name}
                      onClick={() => handleFeatureClick(catKey, feature)}
                      style={{
                        padding: "10px 12px",
                        borderRadius: 8,
                        marginBottom: 4,
                        cursor: "pointer",
                        background: isSelected ? `${cat.color}20` : "transparent",
                        border: isSelected ? `1px solid ${cat.color}40` : "1px solid transparent",
                        transition: "all 0.15s ease",
                      }}
                      onMouseEnter={(e) => {
                        if (!isSelected) e.currentTarget.style.background = "#21262D";
                      }}
                      onMouseLeave={(e) => {
                        if (!isSelected) e.currentTarget.style.background = "transparent";
                      }}
                    >
                      <div style={{ fontSize: 12.5, fontWeight: 600, marginBottom: 6 }}>
                        {feature.name}
                      </div>
                      <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                        {feature.events.map((event) => (
                          <span key={event.name} style={{
                            fontSize: 10,
                            padding: "2px 6px",
                            borderRadius: 4,
                            background: EVENT_TYPE_COLORS[event.type]?.bg || "#333",
                            color: EVENT_TYPE_COLORS[event.type]?.text || "#fff",
                            fontFamily: "'JetBrains Mono', monospace",
                            whiteSpace: "nowrap",
                          }}>
                            {event.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Detail panel */}
        {selectedFeature && selectedCategory && (
          <div style={{
            flex: "0 0 42%",
            background: "#161B22",
            borderRadius: 12,
            border: `1px solid ${FEATURES[selectedCategory].color}40`,
            overflow: "hidden",
            position: "sticky",
            top: 24,
            alignSelf: "flex-start",
            maxHeight: "calc(100vh - 48px)",
            overflowY: "auto",
          }}>
            {/* Detail header */}
            <div style={{
              padding: "16px 20px",
              borderBottom: "1px solid #21262D",
              background: `${FEATURES[selectedCategory].color}10`,
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <span style={{ fontSize: 11, color: FEATURES[selectedCategory].color, fontWeight: 600 }}>
                    {FEATURES[selectedCategory].icon} {selectedCategory}
                  </span>
                  <h2 style={{ margin: "4px 0 0", fontSize: 18, fontWeight: 700 }}>
                    {selectedFeature.name}
                  </h2>
                  {selectedFeature.desc && (
                    <p style={{ margin: "6px 0 0", fontSize: 11, color: "#8B949E", lineHeight: 1.5 }}>
                      {selectedFeature.desc}
                    </p>
                  )}
                </div>
                <button
                  onClick={() => { setSelectedFeature(null); setSelectedCategory(null); }}
                  style={{
                    background: "#21262D",
                    border: "1px solid #30363D",
                    color: "#8B949E",
                    borderRadius: 6,
                    padding: "4px 10px",
                    cursor: "pointer",
                    fontSize: 12,
                  }}
                >✕</button>
              </div>
            </div>

            {/* Events section */}
            <div style={{ padding: "16px 20px" }}>
              <h3 style={{
                fontSize: 11,
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                color: "#8B949E",
                margin: "0 0 12px",
                fontWeight: 600,
              }}>User Events</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {selectedFeature.events.map((event) => (
                  <div key={event.name} style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "8px 12px",
                    borderRadius: 8,
                    background: "#0D1117",
                    border: "1px solid #21262D",
                  }}>
                    <code style={{
                      fontFamily: "'JetBrains Mono', monospace",
                      fontSize: 12,
                      color: "#E6EDF3",
                    }}>
                      {event.name}
                    </code>
                    <span style={{
                      fontSize: 10,
                      padding: "3px 8px",
                      borderRadius: 10,
                      background: EVENT_TYPE_COLORS[event.type]?.bg,
                      color: EVENT_TYPE_COLORS[event.type]?.text,
                      fontWeight: 600,
                    }}>
                      {event.type}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Fields section */}
            <div style={{ padding: "0 20px 20px" }}>
              <h3 style={{
                fontSize: 11,
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                color: "#8B949E",
                margin: "0 0 12px",
                fontWeight: 600,
              }}>Data Fields</h3>
              <div style={{
                background: "#0D1117",
                borderRadius: 8,
                border: "1px solid #21262D",
                overflow: "hidden",
              }}>
                {selectedFeature.fields.map((field, i) => (
                  <div key={field.name} style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "8px 12px",
                    borderBottom: i < selectedFeature.fields.length - 1 ? "1px solid #161B22" : "none",
                    gap: 8,
                  }}>
                    <code style={{
                      fontFamily: "'JetBrains Mono', monospace",
                      fontSize: 11.5,
                      color: "#E6EDF3",
                      flex: 1,
                    }}>
                      {field.name}
                    </code>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <span style={{
                        fontSize: 10,
                        color: FIELD_TYPE_STYLES[field.type] || "#8B949E",
                        fontFamily: "'JetBrains Mono', monospace",
                        fontWeight: 500,
                      }}>
                        {field.type}
                      </span>
                      {field.values && (
                        <span style={{
                          fontSize: 9,
                          color: "#8B949E",
                          maxWidth: 180,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                          fontFamily: "'JetBrains Mono', monospace",
                        }}
                          title={field.values}
                        >
                          {field.values}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Data Quality Checks */}
            <div style={{ padding: "0 20px 20px" }}>
              <h3 style={{
                fontSize: 11,
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                color: "#8B949E",
                margin: "0 0 12px",
                fontWeight: 600,
              }}>
                <span style={{ color: "#F39C12" }}>⚠</span> Data Quality Checks
              </h3>
              <div style={{
                background: "#1A1200",
                border: "1px solid #F39C1230",
                borderRadius: 8,
                overflow: "hidden",
              }}>
                {getQualityChecks(selectedCategory, selectedFeature.name).map((check, i) => (
                  <div key={i} style={{
                    padding: "8px 12px",
                    borderBottom: i < getQualityChecks(selectedCategory, selectedFeature.name).length - 1 ? "1px solid #21262D" : "none",
                    display: "flex",
                    gap: 8,
                    alignItems: "flex-start",
                  }}>
                    <span style={{
                      fontSize: 9,
                      padding: "2px 6px",
                      borderRadius: 4,
                      fontWeight: 600,
                      whiteSpace: "nowrap",
                      marginTop: 1,
                      background: {
                        dedup: "#E9456020", nulls: "#2980B920", range: "#27AE6020",
                        timezone: "#F39C1220", consistency: "#8E44AD20", freshness: "#16A08520",
                        filtering: "#C0392B20", schema: "#E67E2220",
                      }[check.type] || "#33333380",
                      color: {
                        dedup: "#E94560", nulls: "#2980B9", range: "#27AE60",
                        timezone: "#F39C12", consistency: "#8E44AD", freshness: "#16A085",
                        filtering: "#C0392B", schema: "#E67E22",
                      }[check.type] || "#8B949E",
                    }}>
                      {check.type}
                    </span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 11.5, color: "#E6EDF3", marginBottom: 2 }}>{check.check}</div>
                      <div style={{ fontSize: 10, color: "#8B949E", fontFamily: "'JetBrains Mono', monospace" }}>{check.how}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Analytics angles */}
            <div style={{ padding: "0 20px 20px" }}>
              <h3 style={{
                fontSize: 11,
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                color: "#8B949E",
                margin: "0 0 12px",
                fontWeight: 600,
              }}>Analytics Angles</h3>
              <div style={{
                background: `${FEATURES[selectedCategory].color}08`,
                border: `1px solid ${FEATURES[selectedCategory].color}20`,
                borderRadius: 8,
                padding: 12,
                fontSize: 12,
                lineHeight: 1.6,
                color: "#C9D1D9",
              }}>
                {getAnalyticsAngles(selectedCategory, selectedFeature.name).map((angle, i) => (
                  <div key={i} style={{ marginBottom: 6, display: "flex", gap: 6 }}>
                    <span style={{ color: FEATURES[selectedCategory].color }}>→</span>
                    <span>{angle}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>}

      {/* Metrics View */}
      {view === "metrics" && (
        <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
          <div style={{
            flex: selectedMetric ? "0 0 55%" : "1 1 100%",
            display: "grid",
            gridTemplateColumns: selectedMetric ? "1fr 1fr" : "repeat(3, 1fr)",
            gap: 12,
          }}>
            {Object.entries(METRICS).map(([catKey, cat]) => (
              <div key={catKey} style={{
                background: "#161B22",
                borderRadius: 12,
                border: `1px solid ${selectedMetricCat === catKey ? cat.color : "#21262D"}`,
                overflow: "hidden",
              }}>
                <div style={{
                  padding: "12px 14px",
                  borderBottom: "1px solid #21262D",
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  background: `${cat.color}10`,
                }}>
                  <span style={{ fontSize: 18 }}>{cat.icon}</span>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: cat.color }}>{catKey}</div>
                    <div style={{ fontSize: 11, color: "#8B949E" }}>{cat.metrics.length} metrics</div>
                  </div>
                </div>
                <div style={{ padding: 8 }}>
                  {cat.metrics.map((metric) => {
                    const isSelected = selectedMetric?.name === metric.name && selectedMetricCat === catKey;
                    return (
                      <div key={metric.name}
                        onClick={() => {
                          if (isSelected) { setSelectedMetric(null); setSelectedMetricCat(null); }
                          else { setSelectedMetric(metric); setSelectedMetricCat(catKey); }
                        }}
                        style={{
                          padding: "10px 12px", borderRadius: 8, marginBottom: 4, cursor: "pointer",
                          background: isSelected ? `${cat.color}20` : "transparent",
                          border: isSelected ? `1px solid ${cat.color}40` : "1px solid transparent",
                        }}
                        onMouseEnter={(e) => { if (!isSelected) e.currentTarget.style.background = "#21262D"; }}
                        onMouseLeave={(e) => { if (!isSelected) e.currentTarget.style.background = isSelected ? `${cat.color}20` : "transparent"; }}
                      >
                        <div style={{ fontSize: 12.5, fontWeight: 600, marginBottom: 4 }}>{metric.name}</div>
                        <div style={{ fontSize: 10, color: "#8B949E", lineHeight: 1.4 }}>{metric.definition}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Metric detail panel */}
          {selectedMetric && selectedMetricCat && (
            <div style={{
              flex: "0 0 42%", background: "#161B22", borderRadius: 12,
              border: `1px solid ${METRICS[selectedMetricCat].color}40`,
              overflow: "hidden", position: "sticky", top: 24, alignSelf: "flex-start",
              maxHeight: "calc(100vh - 48px)", overflowY: "auto",
            }}>
              <div style={{
                padding: "16px 20px", borderBottom: "1px solid #21262D",
                background: `${METRICS[selectedMetricCat].color}10`,
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <span style={{ fontSize: 11, color: METRICS[selectedMetricCat].color, fontWeight: 600 }}>
                      {METRICS[selectedMetricCat].icon} {selectedMetricCat}
                    </span>
                    <h2 style={{ margin: "4px 0 0", fontSize: 18, fontWeight: 700 }}>{selectedMetric.name}</h2>
                    <p style={{ margin: "6px 0 0", fontSize: 11, color: "#8B949E", lineHeight: 1.5 }}>{selectedMetric.definition}</p>
                  </div>
                  <button onClick={() => { setSelectedMetric(null); setSelectedMetricCat(null); }}
                    style={{ background: "#21262D", border: "1px solid #30363D", color: "#8B949E", borderRadius: 6, padding: "4px 10px", cursor: "pointer", fontSize: 12 }}>✕</button>
                </div>
              </div>

              {/* Formula */}
              <div style={{ padding: "16px 20px" }}>
                <h3 style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.08em", color: "#8B949E", margin: "0 0 8px", fontWeight: 600 }}>Formula</h3>
                <div style={{ background: "#0D1117", border: "1px solid #21262D", borderRadius: 8, padding: "10px 12px" }}>
                  <code style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: "#E6EDF3", lineHeight: 1.6 }}>{selectedMetric.formula}</code>
                </div>
                <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
                  <span style={{ fontSize: 10, padding: "2px 8px", borderRadius: 10, background: "#21262D", color: "#8B949E" }}>Grain: {selectedMetric.grain}</span>
                </div>
              </div>

              {/* Source Events */}
              <div style={{ padding: "0 20px 16px" }}>
                <h3 style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.08em", color: "#8B949E", margin: "0 0 8px", fontWeight: 600 }}>Source Events</h3>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                  {selectedMetric.events.map(evt => (
                    <span key={evt} style={{
                      fontSize: 10, padding: "3px 8px", borderRadius: 4, background: "#0D1117",
                      border: "1px solid #21262D", color: "#E6EDF3",
                      fontFamily: "'JetBrains Mono', monospace",
                    }}>{evt}</span>
                  ))}
                </div>
              </div>

              {/* Required Fields */}
              <div style={{ padding: "0 20px 16px" }}>
                <h3 style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.08em", color: "#8B949E", margin: "0 0 8px", fontWeight: 600 }}>Required Fields</h3>
                <div style={{ background: "#0D1117", borderRadius: 8, border: "1px solid #21262D", overflow: "hidden" }}>
                  {selectedMetric.fields.map((field, i) => {
                    const fname = typeof field === 'string' ? field : field.name;
                    const fdesc = typeof field === 'object' ? field.desc : '';
                    return (
                      <div key={fname} style={{
                        padding: "6px 12px", borderBottom: i < selectedMetric.fields.length - 1 ? "1px solid #161B22" : "none",
                        display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8,
                      }}>
                        <code style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: "#E6EDF3", whiteSpace: "nowrap" }}>{fname}</code>
                        {fdesc && <span style={{ fontSize: 9.5, color: "#6E7681", textAlign: "right", lineHeight: 1.3 }}>{fdesc}</span>}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Segment By */}
              <div style={{ padding: "0 20px 16px" }}>
                <h3 style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.08em", color: "#8B949E", margin: "0 0 8px", fontWeight: 600 }}>Segment By</h3>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                  {selectedMetric.segmentBy.map(seg => (
                    <span key={seg} style={{
                      fontSize: 10, padding: "3px 8px", borderRadius: 10,
                      background: `${METRICS[selectedMetricCat].color}15`,
                      border: `1px solid ${METRICS[selectedMetricCat].color}30`,
                      color: METRICS[selectedMetricCat].color,
                      fontFamily: "'JetBrains Mono', monospace",
                    }}>{seg}</span>
                  ))}
                </div>
              </div>

              {/* Watch For */}
              <div style={{ padding: "0 20px 20px" }}>
                <h3 style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.08em", color: "#8B949E", margin: "0 0 8px", fontWeight: 600 }}>
                  <span style={{ color: "#F39C12" }}>⚠</span> Watch For
                </h3>
                <div style={{
                  background: "#1A1200", border: "1px solid #F39C1230", borderRadius: 8, padding: 12,
                  fontSize: 11.5, lineHeight: 1.6, color: "#C9D1D9",
                }}>
                  {selectedMetric.watchFor}
                </div>
              </div>

              {/* SQL */}
              {selectedMetric.sql && (
                <div style={{ padding: "0 20px 20px" }}>
                  <h3 style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.08em", color: "#8B949E", margin: "0 0 8px", fontWeight: 600 }}>
                    SQL
                  </h3>
                  <div style={{
                    background: "#0D1117", border: "1px solid #21262D", borderRadius: 8, padding: 14,
                    overflowX: "auto", maxHeight: 400, overflowY: "auto",
                  }}>
                    <pre style={{
                      fontFamily: "'JetBrains Mono', monospace", fontSize: 10.5, lineHeight: 1.6,
                      color: "#C9D1D9", margin: 0, whiteSpace: "pre-wrap", wordBreak: "break-word",
                    }}>{selectedMetric.sql}</pre>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Money Flow Diagram */}
      {view === "flow" && (
        <div style={{ maxWidth: 900, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 24 }}>
            <h2 style={{ fontSize: 18, fontWeight: 700, margin: "0 0 6px" }}>bunq Liquidity System</h2>
            <p style={{ fontSize: 12, color: "#8B949E", margin: 0 }}>Money in, money out, and the margin in between</p>
          </div>

          {/* INFLOWS */}
          <div style={{ background: "#0A1A0A", border: "1px solid #27AE6040", borderRadius: 12, padding: 20, marginBottom: 8 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
              <div style={{ width: 32, height: 32, borderRadius: "50%", background: "#27AE60", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>↓</div>
              <div>
                <div style={{ fontSize: 14, fontWeight: 700, color: "#27AE60" }}>INFLOWS</div>
                <div style={{ fontSize: 10, color: "#6E7681" }}>Sources of deposits and revenue that fund operations</div>
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              {[
                { category: "User Deposits", color: "#27AE60", items: [
                  { name: "Salary Deposits", desc: "Recurring SEPA-in from employers. Highest-quality: sticky, predictable, primary bank signal.", size: "large" },
                  { name: "Top-ups", desc: "iDEAL (free), bank transfer, Apple Pay (fees), credit card (fees), Paysafe cash. First funding after signup.", size: "large" },
                  { name: "Incoming Transfers", desc: "Ad-hoc SEPA-in from other banks, family, friends. Variable and less predictable.", size: "medium" },
                  { name: "FX Account Funding", desc: "EUR converted to foreign currencies. The conversion generates FX margin.", size: "small" },
                ]},
                { category: "Revenue Streams", color: "#2980B9", items: [
                  { name: "Subscription Fees", desc: "Core €2.99 / Pro €9.99 / Elite €18.99 / Pack €29. Monthly recurring. Primary revenue.", size: "large" },
                  { name: "Interest Income (Lending)", desc: "bunq lends/invests deposits. Must exceed interest paid out for positive NIM.", size: "large" },
                  { name: "Trading Commissions", desc: "Crypto (0.49-1.99%), Stocks (discounted 20-50% by plan). Growing line.", size: "medium" },
                  { name: "FX Markup", desc: "Beyond free allowance (5/mo Pro, 10/mo Elite). Per-transaction fee.", size: "medium" },
                  { name: "SWIFT Fees", desc: "€5-€25 per international wire. Low volume, high margin.", size: "small" },
                  { name: "Top-up & ATM Fees", desc: "Apple Pay/credit card top-up fees. ATM fees beyond €500/mo.", size: "small" },
                  { name: "Credit Card Interest", desc: "Interest on unpaid credit balances. Revenue + risk.", size: "small" },
                  { name: "Partner Revenue", desc: "Referral commissions from cashback partners (AH, Amazon, etc.).", size: "small" },
                ]},
              ].map(group => (
                <div key={group.category}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: group.color, marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.05em" }}>{group.category}</div>
                  {group.items.map(item => (
                    <div key={item.name} style={{
                      padding: "8px 10px", marginBottom: 4, borderRadius: 6, background: "#161B22", border: "1px solid #21262D",
                      borderLeft: `3px solid ${group.color}${item.size === 'large' ? '' : item.size === 'medium' ? '80' : '40'}`,
                    }}>
                      <div style={{ fontSize: 11, fontWeight: 600, color: "#E6EDF3", marginBottom: 2 }}>{item.name}</div>
                      <div style={{ fontSize: 9.5, color: "#8B949E", lineHeight: 1.4 }}>{item.desc}</div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>

          {/* CENTER — The Pool */}
          <div style={{
            background: "linear-gradient(135deg, #1a1a2e, #16213e)", border: "1px solid #2980B940",
            borderRadius: 12, padding: 20, marginBottom: 8, textAlign: "center",
          }}>
            <div style={{ fontSize: 28, marginBottom: 4 }}>🏦</div>
            <div style={{ fontSize: 16, fontWeight: 700, color: "#E6EDF3" }}>bunq Deposit Pool</div>
            <div style={{ fontSize: 11, color: "#8B949E", marginBottom: 12 }}>€8B+ total deposits from 20M+ users</div>
            <div style={{ display: "flex", justifyContent: "center", gap: 12, flexWrap: "wrap" }}>
              {[
                { label: "Checking", desc: "Near-zero cost. Daily spending.", color: "#27AE60" },
                { label: "EUR Savings (1.51%)", desc: "Variable rate. Bulk of deposits.", color: "#2980B9" },
                { label: "USD/GBP (3.01%)", desc: "High cost. Attracts expats.", color: "#E67E22" },
                { label: "Term Deposits", desc: "Fixed rate. Cannot adjust.", color: "#E94560" },
                { label: "Credit Float", desc: "Unpaid credit. Risk exposure.", color: "#8E44AD" },
              ].map(p => (
                <div key={p.label} style={{ padding: "6px 10px", borderRadius: 8, background: "#0D1117", border: `1px solid ${p.color}40`, maxWidth: 140, textAlign: "center" }}>
                  <div style={{ fontSize: 10, fontWeight: 600, color: p.color }}>{p.label}</div>
                  <div style={{ fontSize: 9, color: "#6E7681" }}>{p.desc}</div>
                </div>
              ))}
            </div>
            <div style={{ marginTop: 12, padding: "6px 14px", background: "#F39C1215", border: "1px solid #F39C1230", borderRadius: 8, display: "inline-block" }}>
              <span style={{ fontSize: 11, color: "#F39C12", fontWeight: 600 }}>NIM = Interest Earned on Pool - Interest Paid to Users</span>
            </div>
          </div>

          {/* OUTFLOWS */}
          <div style={{ background: "#1A0A0A", border: "1px solid #E9456040", borderRadius: 12, padding: 20, marginBottom: 8 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
              <div style={{ width: 32, height: 32, borderRadius: "50%", background: "#E94560", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>↑</div>
              <div>
                <div style={{ fontSize: 14, fontWeight: 700, color: "#E94560" }}>OUTFLOWS</div>
                <div style={{ fontSize: 10, color: "#6E7681" }}>Costs, withdrawals, and obligations reducing the pool</div>
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              {[
                { category: "User Withdrawals", color: "#E94560", items: [
                  { name: "Card Payments (POS/Online)", desc: "Money spent at merchants. Leaves deposit base. Higher usage = smaller pool but engaged users.", size: "large" },
                  { name: "Outgoing Transfers", desc: "SEPA-out to other banks. If this exceeds incoming, user is draining bunq.", size: "large" },
                  { name: "ATM Cash Withdrawals", desc: "Physical cash exits the digital system entirely.", size: "medium" },
                  { name: "Savings Withdrawals", desc: "From savings to checking or out. Reduces high-yield deposit base.", size: "medium" },
                  { name: "Investment Purchases", desc: "Crypto/stock buys. Leaves checking but stays in bunq ecosystem (partner brokers).", size: "small" },
                ]},
                { category: "Operating Costs", color: "#8E44AD", items: [
                  { name: "Interest Paid to Users", desc: "1.51% EUR, 3.01% USD/GBP savings. Weekly payouts. Largest variable cost. Grows with deposits.", size: "large" },
                  { name: "Customer Acquisition", desc: "Paid channels (Meta, Google), referral rewards (€100), promo spend. CAC per activated user.", size: "large" },
                  { name: "Cashback & Promos", desc: "AH cashback, Spin & Win prizes, partner deals. Engagement and acquisition spend.", size: "medium" },
                  { name: "Payment Processing", desc: "Mastercard network fees, SEPA clearing, SWIFT correspondent fees. Per-transaction.", size: "medium" },
                  { name: "Infrastructure", desc: "AWS hosting, DNB compliance, fraud systems, Kraken/broker partnerships.", size: "medium" },
                  { name: "Employees & Ops", desc: "Engineering, support, management. Fixed cost scaling with user growth.", size: "medium" },
                  { name: "Tree Planting", desc: "1 tree per €100-250 spent. ESG commitment. Small but brand-defining.", size: "small" },
                  { name: "eSIM & Insurance", desc: "Wholesale data packages, travel insurance premiums for Elite users.", size: "small" },
                  { name: "Credit Losses", desc: "Unpaid credit balances written off. Risk side of credit interest revenue.", size: "small" },
                  { name: "DGS Contribution", desc: "Dutch Deposit Guarantee Scheme. Regulatory cost based on deposit volume.", size: "small" },
                ]},
              ].map(group => (
                <div key={group.category}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: group.color, marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.05em" }}>{group.category}</div>
                  {group.items.map(item => (
                    <div key={item.name} style={{
                      padding: "8px 10px", marginBottom: 4, borderRadius: 6, background: "#161B22", border: "1px solid #21262D",
                      borderLeft: `3px solid ${group.color}${item.size === 'large' ? '' : item.size === 'medium' ? '80' : '40'}`,
                    }}>
                      <div style={{ fontSize: 11, fontWeight: 600, color: "#E6EDF3", marginBottom: 2 }}>{item.name}</div>
                      <div style={{ fontSize: 9.5, color: "#8B949E", lineHeight: 1.4 }}>{item.desc}</div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>

          {/* FEEDBACK LOOPS */}
          <div style={{ background: "#161B22", border: "1px solid #D4AC0D40", borderRadius: 12, padding: 20 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
              <div style={{ width: 32, height: 32, borderRadius: "50%", background: "#D4AC0D", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, color: "#0D1117", fontWeight: 700 }}>↻</div>
              <div>
                <div style={{ fontSize: 14, fontWeight: 700, color: "#D4AC0D" }}>FEEDBACK LOOPS</div>
                <div style={{ fontSize: 10, color: "#6E7681" }}>Self-reinforcing cycles that drive growth or decline</div>
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              {[
                { name: "Deposit Growth ⊕", type: "positive", color: "#27AE60",
                  steps: "More deposits → more lending income → can offer higher rates → attracts more deposits",
                  risk: "ECB rate cuts compress lending income, or competitor offers higher rates" },
                { name: "Feature Adoption ⊕", type: "positive", color: "#2980B9",
                  steps: "User tries savings → earns interest → tries stocks → earns points → refers friend → both earn rewards",
                  risk: "Onboarding doesn't guide users to 2nd/3rd feature, or feature quality regresses" },
                { name: "Primary Bank ⊕", type: "positive", color: "#8E44AD",
                  steps: "Salary deposited → auto-sort sub-accounts → recurring bills set up → balance grows → near-zero churn",
                  risk: "Job loss stops salary, competing bank offers switching bonus, or direct debit fails" },
                { name: "Referral Network ⊕", type: "positive", color: "#F39C12",
                  steps: "Happy user → shares referral → friend joins → both get €100 → friend becomes happy → shares again",
                  risk: "Monthly cap too low, reward not compelling, or referred users don't activate" },
                { name: "Churn Spiral ⊖", type: "negative", color: "#E94560",
                  steps: "User stops transacting → balance drains → no interest → less reason to stay → cancels",
                  risk: "Accelerated by: competitor promos, failed payment not retried, or feature regression" },
                { name: "Margin Compression ⊖", type: "negative", color: "#E94560",
                  steps: "High rates attract deposits → deposits grow → interest cost grows faster than lending income → squeeze → must cut rates or raise fees",
                  risk: "The core banking risk: if bunq cannot deploy deposits profitably, high rates become unsustainable" },
              ].map(loop => (
                <div key={loop.name} style={{
                  padding: 12, borderRadius: 8,
                  background: loop.type === "positive" ? "#0A1A0A" : "#1A0A0A",
                  border: `1px solid ${loop.color}30`,
                }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: loop.color, marginBottom: 6 }}>{loop.name}</div>
                  <div style={{ fontSize: 10.5, color: "#C9D1D9", lineHeight: 1.5, marginBottom: 8 }}>{loop.steps}</div>
                  <div style={{ fontSize: 9.5, color: "#8B949E", lineHeight: 1.4, padding: "6px 8px", background: "#0D1117", borderRadius: 4 }}>
                    <span style={{ color: "#F39C12", fontWeight: 600 }}>Breaks if: </span>{loop.risk}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function getAnalyticsAngles(category, featureName) {
  const angles = {
    "Payments & Cards": {
      "Card Payment (POS)": [
        "WAU trend over time — is card usage growing or plateauing?",
        "Merchant category distribution — what are users spending on?",
        "International vs domestic payment ratio by user segment",
        "Average transaction value by plan tier (Free vs Pro vs Elite)",
        "Time-of-day and day-of-week patterns — when do users spend?",
      ],
      "Online Payment": [
        "Online vs POS ratio — is digital spending growing faster?",
        "3DS failure rate — are we losing transactions to verification friction?",
        "Recurring online payments as a stickiness signal",
        "Device type (iOS vs Android) spending behavior differences",
      ],
      "Contactless (NFC)": [
        "Does Apple/Google Pay setup in week 1 predict higher retention?",
        "Contactless adoption rate by country (market maturity effect)",
        "Contactless users' transaction frequency vs non-contactless",
      ],
      "SEPA Transfer": [
        "Internal vs external transfer ratio — are users centralizing finances?",
        "Recurring SEPA as salary indicator — can we detect primary bank status?",
        "Transfer volume as a leading indicator of savings behavior",
      ],
      "bunq.me Request": [
        "Payment request conversion rate (created → fulfilled)",
        "Share method effectiveness (link vs QR vs SMS)",
        "Do payment requests drive non-user acquisition?",
      ],
      "Batch Payment": [
        "Business vs personal usage identification",
        "Batch size distribution — operational complexity indicator",
      ],
      "Scan Invoice / QR": [
        "Scan-to-payment conversion rate — how often do scans lead to completed payments?",
        "Invoice scan vs QR scan ratio — which method do users prefer?",
        "AI-assisted detection accuracy — does auto-detected amount match final payment?",
        "Scan as onboarding behavior — do new users who scan invoices early retain better?",
      ],
      "Add Money (Top-up)": [
        "Top-up method distribution — which funding sources do users prefer?",
        "First top-up method as primary bank indicator (iDEAL = Dutch bank, bank transfer = traditional)",
        "Top-up frequency and amount — increasing or decreasing over user lifecycle?",
        "Fee-bearing methods (Apple Pay, credit card) vs free — revenue opportunity or friction?",
        "Cash deposit (Paysafe) users as distinct segment — different demographics?",
      ],
      "Tap to Pay (Merchant)": [
        "Tap to Pay activation as business user signal",
        "Revenue from merchant-side payments vs consumer-side",
      ],
    },
    "Accounts & Budgeting": {
      "Sub-Accounts": [
        "Sub-account count vs 3-month retention correlation",
        "Time to create first sub-account after signup",
        "Multi-IBAN usage by country — which markets use local IBANs?",
        "Transfer-between-accounts frequency as engagement proxy",
      ],
      "Payment Sorter": [
        "Adoption funnel: eligible → configured → actively used",
        "Does automated income sorting increase savings rate?",
        "Sorter users' churn rate vs manual budgeters",
      ],
      "Budget Insights": [
        "Which spending categories trigger the most budget alerts?",
        "Do users who set budgets actually spend less over time?",
        "Insight view frequency as engagement health signal",
      ],
      "Joint Account": [
        "Joint account holders' LTV vs solo account holders",
        "Invite acceptance rate and time-to-accept",
        "Joint accounts as a churn barrier (social lock-in)",
      ],
      "Foreign Currency Account": [
        "Which currencies are most popular — travel vs investment vs remittance?",
        "FX account users' plan tier distribution (expect higher Pro/Elite)",
        "Conversion frequency and direction — EUR→foreign or foreign→EUR?",
        "FX account as a precursor to international card spending?",
      ],
      "External Bank Link": [
        "Do users who link external banks consolidate faster to bunq as primary?",
        "External bank link as a primary bank detection signal",
        "Sync frequency — are users actively checking external balances?",
      ],
      "Child Account": [
        "Child account creation as family churn barrier",
        "Pocket money automation rate and amount distribution",
        "Parent retention rate vs non-parent users",
        "Child account spending patterns — category distribution",
      ],
    },
    "Savings & Investments": {
      "Savings Account": [
        "Balance threshold that maximizes retention (decision tree)",
        "Weekly interest payout as an engagement anchor",
        "USD/GBP savings adoption by country — FX savings behavior",
        "Savings balance growth curve by cohort",
      ],
      "Term Deposits": [
        "Does locking money increase overall app engagement?",
        "Term deposit users' card payment frequency vs non-users",
        "Auto-renew rate as a satisfaction signal",
      ],
      "Round-ups": [
        "Cumulative round-up savings over 6 months",
        "Does enabling round-ups lead to higher savings account balances?",
        "Round-up as gateway to active savings behavior",
      ],
      "Crypto Trading": [
        "Crypto adopters: new user segment or existing power users?",
        "Does crypto trading cannibalize savings deposits?",
        "Trading frequency decay curve after first purchase",
        "Alert-to-trade conversion rate",
      ],
      "Stock Trading": [
        "Stock investors' plan distribution (expect higher Pro/Elite)",
        "Cross-sell: do stock users also use crypto and savings?",
        "Fee revenue per active investor by plan tier",
        "Social proof impact — do 'Bought by X people' signals drive purchases?",
      ],
      "Savings Goal": [
        "Do users with explicit savings goals save more than those without?",
        "Goal completion rate — what percentage of goals are reached?",
        "Goal amount distribution — what are users saving for?",
        "Goal setters' retention vs non-goal users",
      ],
    },
    "Loyalty & Gamification": {
      "bunq Points": [
        "Points earn rate vs redemption rate — is there point hoarding?",
        "Which earn actions drive most points (spend vs salary vs referral)?",
        "Reward preference distribution — what do users redeem for?",
        "Do points users have higher card spend (earn motivation)?",
        "Points balance at churn — do users leave with unredeemed points?",
      ],
      "Pay Spin & Win": [
        "Does the spin mechanic increase card payment frequency at eligible merchants?",
        "Spin engagement decay — how quickly do users stop spinning?",
        "Category targeting — bars/restaurants vs groceries, which drives more card usage?",
        "Win rate perception — does winning correlate with future card usage?",
      ],
      "Trees & Sustainability": [
        "Do eco-conscious features (trees, Freedom of Choice) reduce churn for Green plan users?",
        "Trees planted as engagement gamification — does milestone viewing drive spending?",
        "CO2 offset as a marketing differentiator — does it appear in referral conversations?",
      ],
      "Referral Program": [
        "Referral chain depth and viral coefficient",
        "Context of referral share — which screen drives most referrals (home vs cards vs savings)?",
        "Referred users' quality — activation rate and LTV vs organic",
        "Referral reward type effectiveness (€100 cash vs bonus interest vs spins)",
        "Monthly cap impact — do users who hit the limit behave differently?",
      ],
      "Promotions & Cashback": [
        "Cashback redemption rate by merchant and country",
        "Do country-specific promos (Albert Heijn NL, Glovo ES) drive card payment frequency?",
        "Promo-acquired card spend vs organic — does cashback create lasting behavior change?",
        "Partner deal click-through rate — which partnerships generate engagement?",
        "Amplifier Effect interest boost — does it increase deposit volume?",
        "Promo rotation frequency — how often should promos change to prevent fatigue?",
      ],
    },
    "Onboarding & Lifecycle": {
      "KYC Verification": [
        "KYC completion rate by country, ID type, and account purpose",
        "Drop-off point: account type selection → ID scan → selfie → approval",
        "Expat users (residence permit) vs citizen (passport/ID) — completion rate and time",
        "Account purpose distribution: personal vs business vs joint partner vs joint child",
        "Retry rate and its correlation with eventual activation",
        "KYC duration as predictor of user quality",
      ],
      "Trial Period": [
        "Day-by-day feature usage during trial — what hooks users?",
        "Optimal trial length analysis (do users decide before day 30?)",
        "Features used during trial that predict conversion",
        "Trial-to-paid conversion rate by acquisition channel",
      ],
      "Plan Management": [
        "What events happen in the 7 days before an upgrade?",
        "Downgrade triggers — feature removal impact?",
        "Plan tenure distribution — how long before users change?",
        "Revenue impact of plan mix shifts over time",
        "Student verification approval rate and time-to-approve via Finn",
        "Do students convert to paid plans after graduation?",
        "Elite trial → student switch rate — how many elite trialers discover the student discount?",
      ],
      "Invoice & Billing": [
        "Days-to-pay as a churn predictor (late payers churn more?)",
        "Failed invoice retry success rate",
        "Invoice amount sensitivity — do price increases cause churn?",
      ],
      "Physical Card": [
        "Days from order to activation as engagement signal",
        "Physical card holders' spending vs virtual-only users",
        "Card activation as an activation milestone — does it matter?",
      ],
      "bunq Pack": [
        "Pack churn rate vs individual Pro subscribers — how strong is the social lock-in?",
        "Invite acceptance rate and time-to-accept",
        "Pack composition: 4x Pro vs 3 Pro + 1 Business — which is more common?",
        "Pack dissolution triggers — does one member leaving cause the whole pack to churn?",
        "Revenue per user: €29/4 = €7.25 vs €9.99 individual Pro — is it cannibalization or growth?",
        "Do pack members use more features than solo Pro users?",
      ],
    },
    "AI & Finn": {
      "Finn Chat": [
        "Resolution rate: % of queries resolved without human escalation",
        "Finn usage vs support ticket volume (substitution effect)",
        "Query categories — what do users need help with most?",
        "Finn user satisfaction trend over time (is it improving?)",
      ],
      "Fraud Detection": [
        "False positive rate by alert type — are we blocking good transactions?",
        "User response time to fraud alerts",
        "Fraud alert frequency vs user trust (does it hurt retention?)",
      ],
      "Smart Notifications": [
        "CTR by notification type — what do users actually open?",
        "Notification-to-action rate (opened → completed a transaction)",
        "Optimal notification timing by user timezone",
        "Notification fatigue: does frequency reduce CTR over time?",
      ],
      "Speech Translation": [
        "Usage by travel destination and user home country",
        "Translation users' international spending uplift",
      ],
    },
    "Travel & International": {
      "ZeroFX Payments": [
        "Top currency corridors by volume and transaction count",
        "Free FX allowance utilization rate by plan tier",
        "FX payment frequency as a travel activity proxy",
      ],
      "eSIM Data": [
        "eSIM activation rate among travelers (detected by international txns)",
        "Data usage vs international spending correlation",
        "eSIM as Elite plan upgrade driver",
      ],
      "Travel Insurance": [
        "Insurance activation rate among Elite users",
        "Claim filing rate and approval ratio",
        "Does travel insurance drive Elite upgrades?",
      ],
    },
    "App Engagement": {
      "Session & Login": [
        "DAU/WAU/MAU ratios — how sticky is the app?",
        "Session duration trend by user lifecycle stage",
        "Login frequency as a leading indicator of churn",
        "Screen flow analysis — most common user journeys",
      ],
      "Feature Discovery": [
        "Time to first use of key features after signup",
        "Discovery source effectiveness (onboarding vs notification vs organic)",
        "Feature breadth (number of features used) vs retention",
      ],
      "Support": [
        "Ticket volume trend — are we reducing friction?",
        "Resolution time by category and channel",
        "Support interaction as a churn risk signal",
        "AI vs human resolution satisfaction comparison",
      ],
    },
  };

  return angles[category]?.[featureName] || ["No specific angles defined"];
}

function getQualityChecks(category, featureName) {
  const checks = {
    "Payments & Cards": {
      "Card Payment (POS)": [
        { type: "dedup", check: "Duplicate transactions from network retries", how: "ROW_NUMBER() PARTITION BY transaction_id ORDER BY timestamp" },
        { type: "dedup", check: "Initiated but never completed (orphaned events)", how: "LEFT JOIN initiated ON completed WHERE completed IS NULL" },
        { type: "nulls", check: "NULL merchant_category_code on completed payments", how: "COUNT(*) WHERE mcc IS NULL AND status = 'completed'" },
        { type: "range", check: "Negative or zero amounts on completed transactions", how: "WHERE amount <= 0 AND event_type = 'completed'" },
        { type: "range", check: "Suspiciously high amounts (outliers)", how: "WHERE amount > PERCENTILE(99.9) — flag, don't remove" },
        { type: "timezone", check: "Timestamp in UTC but location in CET — week boundary mismatch", how: "CONVERT_TIMEZONE('UTC','CET',timestamp) for WAU calc" },
        { type: "consistency", check: "is_international=FALSE but location_country != user home country", how: "JOIN user_profiles, compare countries" },
        { type: "freshness", check: "POS transactions settle 24-48h late", how: "Compare txn_date vs loaded_at — define maturity window" },
        { type: "filtering", check: "Internal test accounts and QA transactions", how: "WHERE user_id NOT IN (SELECT id FROM internal_accounts)" },
      ],
      "Online Payment": [
        { type: "dedup", check: "Multiple 3DS events for same transaction (verification retries)", how: "ROW_NUMBER() PARTITION BY transaction_id, event_type" },
        { type: "nulls", check: "Missing merchant_url on completed online payments", how: "COUNT(*) WHERE merchant_url IS NULL" },
        { type: "consistency", check: "is_recurring=TRUE but no matching recurring_setup event", how: "LEFT JOIN recurring_payments ON merchant + user" },
        { type: "range", check: "device_type values outside expected enum", how: "SELECT DISTINCT device_type — check for unexpected values" },
      ],
      "Contactless (NFC)": [
        { type: "dedup", check: "Multiple wallet_setup events for same user+wallet_type", how: "ROW_NUMBER() PARTITION BY user_id, wallet_type ORDER BY timestamp" },
        { type: "consistency", check: "Contactless payment logged but no wallet_setup event exists", how: "LEFT JOIN wallet_setup ON user_id WHERE setup IS NULL" },
        { type: "schema", check: "New wallet_type values appearing (e.g., Samsung Pay added)", how: "SELECT DISTINCT wallet_type — monitor for new values" },
      ],
      "SEPA Transfer": [
        { type: "dedup", check: "Duplicate transfers from retry logic", how: "PARTITION BY sender, recipient, amount, date — within 5min window" },
        { type: "range", check: "Negative transfer amounts", how: "WHERE amount < 0" },
        { type: "consistency", check: "is_instant=TRUE but settlement time > 10 seconds", how: "Compare event timestamps for sent vs confirmed" },
        { type: "nulls", check: "Missing recipient_iban on outgoing transfers", how: "WHERE direction='outgoing' AND recipient_iban IS NULL" },
      ],
      "bunq.me Request": [
        { type: "consistency", check: "amount_received > amount_requested (overpayment)", how: "WHERE amount_received > amount_requested" },
        { type: "freshness", check: "Requests fulfilled but not expired getting both events", how: "Check for requests with both fulfilled AND expired events" },
        { type: "range", check: "fulfillment_time_hours negative or unrealistically large", how: "WHERE fulfillment_time < 0 OR fulfillment_time > 8760" },
      ],
      "Batch Payment": [
        { type: "consistency", check: "payment_count doesn't match actual child transactions", how: "Compare batch.payment_count vs COUNT of linked transactions" },
        { type: "range", check: "total_amount != SUM of individual payment amounts", how: "SUM(child amounts) vs parent total_amount" },
      ],
    },
    "Accounts & Budgeting": {
      "Sub-Accounts": [
        { type: "range", check: "subaccount_count_total > 25 (plan limit)", how: "WHERE subaccount_count > 25 — data entry error or plan mismatch" },
        { type: "consistency", check: "Transfer between accounts with same source and target", how: "WHERE source_account = target_account" },
        { type: "nulls", check: "Missing iban_country on sub-accounts with foreign IBAN", how: "WHERE iban_country IS NULL AND iban NOT LIKE 'NL%'" },
        { type: "dedup", check: "Multiple subaccount_created for same subaccount_id", how: "GROUP BY subaccount_id HAVING COUNT(*) > 1" },
      ],
      "Payment Sorter": [
        { type: "consistency", check: "Sorter rule references deleted sub-account", how: "LEFT JOIN subaccounts WHERE target_account IS NULL" },
        { type: "range", check: "Percentage rules totaling > 100% for same user", how: "SUM(percentage) GROUP BY user_id WHERE rule_type='percentage'" },
        { type: "dedup", check: "sorter_executed events duplicated per salary deposit", how: "PARTITION BY user_id, trigger_date ORDER BY timestamp" },
      ],
      "Budget Insights": [
        { type: "consistency", check: "spent_amount > budget_amount but no budget_exceeded event", how: "LEFT JOIN budget_exceeded WHERE exceeded IS NULL AND spent > budget" },
        { type: "range", check: "Negative budget_amount or spent_amount", how: "WHERE budget_amount < 0 OR spent_amount < 0" },
        { type: "schema", check: "Category values not in expected enum list", how: "SELECT DISTINCT category — check for uncategorized or new values" },
      ],
      "Joint Account": [
        { type: "consistency", check: "member_count=1 on a joint account (should be >= 2)", how: "WHERE account_type='joint' AND member_count < 2" },
        { type: "dedup", check: "Multiple invite_accepted for same user+account", how: "PARTITION BY invited_user_id, account_id" },
        { type: "nulls", check: "Missing relationship_type on joint accounts", how: "WHERE relationship_type IS NULL" },
      ],
    },
    "Savings & Investments": {
      "Savings Account": [
        { type: "range", check: "Negative savings_balance (shouldn't be possible)", how: "WHERE savings_balance < 0" },
        { type: "consistency", check: "interest_paid but interest_rate=0 or balance=0", how: "WHERE interest_amount > 0 AND (rate=0 OR balance=0)" },
        { type: "freshness", check: "Balance snapshots missing for recent dates", how: "COUNT(DISTINCT date) vs expected dates — gaps?" },
        { type: "consistency", check: "Currency not matching plan eligibility (3.01% only on USD/GBP)", how: "WHERE interest_rate=3.01 AND currency NOT IN ('USD','GBP')" },
        { type: "dedup", check: "Multiple interest_paid events for same user on same day", how: "GROUP BY user_id, date HAVING COUNT(*) > 1" },
      ],
      "Term Deposits": [
        { type: "range", check: "maturity_date before creation date", how: "WHERE maturity_date < created_date" },
        { type: "consistency", check: "early_withdrawal event but no corresponding deposit exists", how: "LEFT JOIN term_deposits ON deposit_id WHERE deposit IS NULL" },
        { type: "range", check: "term_months outside offered range (e.g., 0 or >120)", how: "WHERE term_months <= 0 OR term_months > 120" },
      ],
      "Round-ups": [
        { type: "range", check: "roundup_amount > transaction_amount (impossible)", how: "WHERE roundup_amount > transaction_amount" },
        { type: "range", check: "roundup_amount > 1.00 (should be cents only)", how: "WHERE roundup_amount > 1.0" },
        { type: "consistency", check: "roundup_executed but roundup_enabled never logged", how: "LEFT JOIN enabled events ON user_id WHERE enabled IS NULL" },
      ],
      "Crypto Trading": [
        { type: "dedup", check: "Duplicate buy/sell events from API retries", how: "PARTITION BY user_id, asset, amount, timestamp within 60sec window" },
        { type: "range", check: "fee > amount (fee larger than trade)", how: "WHERE fee > amount_eur" },
        { type: "consistency", check: "Unrecognized asset codes", how: "WHERE asset NOT IN (known_assets_list)" },
        { type: "freshness", check: "Exchange rate staleness (rate at execution vs market)", how: "Compare implied rate vs market rate timestamp" },
      ],
      "Stock Trading": [
        { type: "range", check: "Negative shares or zero-amount trades", how: "WHERE shares <= 0 OR amount_eur <= 0" },
        { type: "consistency", check: "is_fractional=FALSE but shares < 1.0", how: "WHERE is_fractional=FALSE AND shares < 1" },
        { type: "schema", check: "Ticker format validation (should match exchange patterns)", how: "WHERE ticker NOT REGEXP '^[A-Z]{1,5}$'" },
      ],
    },
    "Onboarding & Lifecycle": {
      "KYC Verification": [
        { type: "consistency", check: "kyc_approved without prior kyc_started event", how: "LEFT JOIN started ON user_id WHERE started IS NULL" },
        { type: "dedup", check: "Multiple kyc_approved for same user", how: "GROUP BY user_id HAVING COUNT(approved) > 1" },
        { type: "range", check: "verification_duration_sec = 0 or unrealistically large", how: "WHERE duration <= 0 OR duration > 86400" },
        { type: "consistency", check: "kyc_rejected but user has active account/transactions", how: "JOIN transactions ON user_id WHERE kyc_status='rejected'" },
        { type: "nulls", check: "Missing country_of_issue on approved KYC", how: "WHERE status='approved' AND country IS NULL" },
      ],
      "Trial Period": [
        { type: "consistency", check: "trial_converted but no invoice_paid event exists", how: "LEFT JOIN invoices ON user_id WHERE paid IS NULL" },
        { type: "range", check: "trial_duration_days negative or > 60", how: "WHERE trial_days < 0 OR trial_days > 60" },
        { type: "consistency", check: "first_transaction_day > trial_duration_days", how: "WHERE first_txn_day > trial_days" },
        { type: "dedup", check: "Multiple trial_started events for same user", how: "GROUP BY user_id HAVING COUNT(*) > 1" },
        { type: "filtering", check: "Users with trial_started but no KYC completion", how: "LEFT JOIN kyc_completed — possible bot signups" },
      ],
      "Plan Management": [
        { type: "consistency", check: "plan_upgraded where plan_from = plan_to", how: "WHERE plan_from = plan_to — not a real change" },
        { type: "consistency", check: "plan_downgraded but user on Free (can't go lower)", how: "WHERE event='downgraded' AND plan_from='free'" },
        { type: "dedup", check: "Multiple plan changes on same day for same user", how: "GROUP BY user_id, DATE(timestamp) HAVING COUNT(*) > 1" },
        { type: "nulls", check: "Missing plan_from or plan_to on change events", how: "WHERE plan_from IS NULL OR plan_to IS NULL" },
      ],
      "Invoice & Billing": [
        { type: "range", check: "days_to_pay negative (paid before generated)", how: "WHERE paid_date < generated_date" },
        { type: "dedup", check: "Multiple invoice_paid for same invoice_id", how: "GROUP BY invoice_id HAVING COUNT(paid) > 1" },
        { type: "consistency", check: "invoice_failed but user still marked as active subscriber", how: "JOIN user_status WHERE sub_status='active' AND all invoices failed" },
        { type: "freshness", check: "Invoices with no paid or failed status after 30 days", how: "WHERE generated_date < NOW()-30 AND paid IS NULL AND failed IS NULL" },
        { type: "range", check: "Invoice amount doesn't match plan price", how: "JOIN plan_prices — amount should match unless promo" },
      ],
      "Physical Card": [
        { type: "consistency", check: "card_activated without card_ordered event", how: "LEFT JOIN ordered ON card_id WHERE ordered IS NULL" },
        { type: "range", check: "days_to_activate negative or > 90", how: "WHERE days_to_activate < 0 OR days_to_activate > 90" },
        { type: "dedup", check: "Multiple card_activated for same card_id", how: "GROUP BY card_id HAVING COUNT(activated) > 1" },
        { type: "consistency", check: "Card transactions logged for frozen card", how: "JOIN card_status WHERE status='frozen' AND txn EXISTS" },
      ],
    },
    "AI & Finn": {
      "Finn Chat": [
        { type: "dedup", check: "Duplicate finn_query events from double-tap / UI retry", how: "PARTITION BY user_id, query_text within 5sec window" },
        { type: "nulls", check: "Missing query_category on queries (classification failure)", how: "WHERE query_category IS NULL — may indicate AI classification gap" },
        { type: "consistency", check: "resolution_type='resolved' but user_satisfaction='not_helpful'", how: "Contradiction — resolved but user unhappy, investigate" },
        { type: "range", check: "response_time_ms = 0 or > 60000 (cached or timeout)", how: "WHERE response_time <= 0 OR response_time > 60000" },
        { type: "consistency", check: "escalated_to_human but no support_ticket created", how: "LEFT JOIN support_tickets within 1hr window" },
      ],
      "Fraud Detection": [
        { type: "consistency", check: "is_false_positive=TRUE but transaction_blocked still active", how: "Blocked txns confirmed legitimate should be unblocked" },
        { type: "range", check: "risk_score outside 0-1 range", how: "WHERE risk_score < 0 OR risk_score > 1" },
        { type: "dedup", check: "Multiple fraud alerts for same transaction_id", how: "GROUP BY transaction_id HAVING COUNT(alerts) > 1" },
        { type: "freshness", check: "Alerts without user response after 48 hours", how: "WHERE alert_time < NOW()-48hr AND confirmed IS NULL AND denied IS NULL" },
      ],
      "Smart Notifications": [
        { type: "dedup", check: "notification_opened logged multiple times for same notification", how: "PARTITION BY notification_id, event_type" },
        { type: "consistency", check: "notification_opened without prior notification_sent", how: "LEFT JOIN sent ON notification_id WHERE sent IS NULL" },
        { type: "range", check: "time_to_open_sec negative or > 604800 (7 days)", how: "WHERE time_to_open < 0 OR time_to_open > 604800" },
        { type: "consistency", check: "led_to_action=TRUE but no subsequent user event within timeframe", how: "LEFT JOIN user_events within 30min after open" },
      ],
      "Speech Translation": [
        { type: "range", check: "duration_sec = 0 (empty translation) or > 3600", how: "WHERE duration <= 0 OR duration > 3600" },
        { type: "consistency", check: "source_language = target_language (no translation needed)", how: "WHERE source_lang = target_lang" },
      ],
    },
    "Travel & International": {
      "ZeroFX Payments": [
        { type: "consistency", check: "is_zerofx=TRUE but user plan doesn't include free FX", how: "JOIN plan_features — Free plan may not include ZeroFX" },
        { type: "range", check: "exchange_rate deviates > 5% from market rate", how: "Compare with reference FX rate for that day" },
        { type: "consistency", check: "fx_free_remaining negative", how: "WHERE fx_free_remaining < 0" },
        { type: "consistency", check: "source_currency = target_currency (not an FX payment)", how: "WHERE source_currency = target_currency" },
      ],
      "eSIM Data": [
        { type: "range", check: "data_used_gb > data_amount_gb (used more than purchased)", how: "WHERE data_used > data_amount" },
        { type: "consistency", check: "esim_data_depleted but data_used < data_amount", how: "WHERE event='depleted' AND data_used < data_amount" },
        { type: "dedup", check: "Multiple esim_activated for same user+country in same trip", how: "PARTITION BY user_id, country within 7-day window" },
      ],
      "Travel Insurance": [
        { type: "consistency", check: "claim_filed but user not on Elite plan (no insurance)", how: "JOIN plan WHERE plan != 'elite'" },
        { type: "range", check: "trip_duration_days > 365 or <= 0", how: "WHERE trip_days <= 0 OR trip_days > 365" },
        { type: "consistency", check: "claim_approved + claim_denied for same claim (both logged)", how: "GROUP BY claim_id HAVING COUNT(DISTINCT status) > 1" },
      ],
    },
    "App Engagement": {
      "Session & Login": [
        { type: "dedup", check: "Duplicate app_opened from app resume vs cold start", how: "PARTITION BY user_id, session_id — or within 1sec window" },
        { type: "range", check: "session_duration_sec = 0 or > 86400 (24hr open session)", how: "WHERE duration <= 0 OR duration > 86400" },
        { type: "consistency", check: "session_ended without prior app_opened", how: "LEFT JOIN opened ON session_id WHERE opened IS NULL" },
        { type: "filtering", check: "Bot-like patterns: sessions < 1sec, hundreds per day", how: "WHERE session_count_daily > 100 OR avg_duration < 1" },
        { type: "schema", check: "New app_version values (track version rollouts)", how: "SELECT DISTINCT app_version ORDER BY date — monitor releases" },
      ],
      "Feature Discovery": [
        { type: "consistency", check: "feature_first_used without feature_first_viewed", how: "LEFT JOIN viewed ON user_id, feature WHERE viewed IS NULL" },
        { type: "range", check: "days_since_signup negative", how: "WHERE days_since_signup < 0 — timestamp ordering issue" },
        { type: "dedup", check: "Multiple feature_first_viewed for same user+feature", how: "Should be exactly once — PARTITION BY user_id, feature_name" },
      ],
      "Support": [
        { type: "consistency", check: "ticket_resolved without ticket_opened", how: "LEFT JOIN opened ON ticket_id WHERE opened IS NULL" },
        { type: "range", check: "resolution_time_hours negative or > 720 (30 days)", how: "WHERE resolution_time < 0 OR > 720" },
        { type: "consistency", check: "handled_by='finn_ai' but channel='sos_phone'", how: "Phone channel should always be human_agent" },
        { type: "range", check: "rating outside 1-5 range", how: "WHERE rating < 1 OR rating > 5" },
        { type: "dedup", check: "Multiple ratings for same ticket", how: "GROUP BY ticket_id HAVING COUNT(ratings) > 1" },
      ],
    },
  };

  return checks[category]?.[featureName] || [
    { type: "dedup", check: "Check for duplicate events (network retries, double-logging)", how: "ROW_NUMBER() PARTITION BY primary_key ORDER BY timestamp" },
    { type: "nulls", check: "Check NULL values on required fields", how: "COUNT(*) WHERE critical_field IS NULL" },
    { type: "range", check: "Validate value ranges and outliers", how: "MIN/MAX/AVG + percentile checks" },
    { type: "filtering", check: "Exclude internal/test accounts", how: "WHERE user_id NOT IN internal_accounts" },
  ];
}
