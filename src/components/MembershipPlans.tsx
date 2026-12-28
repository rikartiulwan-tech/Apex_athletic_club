import { Check, Sparkles, ArrowRight } from "lucide-react";
import { MEMBERSHIP_PLANS } from "../data/clubData";
import type { MembershipPlan } from "../types";

interface MembershipPlansProps {
  onSelectPlanTrial: (plan: MembershipPlan) => void;
}

export default function MembershipPlans({ onSelectPlanTrial }: MembershipPlansProps) {
  return (
    <section id="memberships" className="py-20 sm:py-24 border-t border-borderline/70">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <div className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">
            Transparent Club Tiers
          </div>
          <h2 className="mt-3 font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-ivory">
            Membership Plans
          </h2>
          <p className="mt-4 text-sm sm:text-base text-muted leading-relaxed">
            Every membership is month-to-month with zero initiation pressure. Experience the club
            first with a complimentary trial pass before deciding.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-7 items-stretch">
          {MEMBERSHIP_PLANS.map((plan) => (
            <div
              key={plan.id}
              className={`relative rounded-3xl p-7 sm:p-8 flex flex-col transition-all duration-300 ${
                plan.popular
                  ? "bg-charcoal-elevated border-2 border-gold shadow-gold lg:-mt-3 lg:mb-3"
                  : "luxury-card hover:border-borderline/90 hover:border-gold/30"
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 inline-flex items-center gap-1.5 rounded-full bg-gold-gradient px-4 py-1 text-[11px] font-bold uppercase tracking-widest text-obsidian shadow-gold">
                  <Sparkles className="w-3 h-3" />
                  Most Popular
                </div>
              )}

              <div>
                <h3 className="font-display text-2xl font-semibold text-ivory">{plan.name}</h3>
                <p className="mt-2 text-sm text-muted leading-relaxed min-h-[42px]">
                  {plan.tagline}
                </p>

                <div className="mt-6 flex items-baseline gap-1">
                  <span className="font-display text-5xl font-semibold text-ivory">
                    ${plan.price}
                  </span>
                  <span className="text-sm text-muted font-medium">{plan.cadence}</span>
                </div>
                <div className="mt-1 text-xs text-emerald font-medium">
                  Includes complimentary first trial visit
                </div>
              </div>

              <div className="my-7 h-px bg-borderline" />

              <ul className="space-y-3.5 flex-1">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-3 text-sm text-ivory/90">
                    <span
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                        plan.popular
                          ? "bg-gold/20 text-gold"
                          : "bg-emerald/15 text-emerald"
                      }`}
                    >
                      <Check className="w-3 h-3 stroke-[2.5]" />
                    </span>
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                onClick={() => onSelectPlanTrial(plan)}
                className={`mt-8 w-full inline-flex items-center justify-center gap-2 rounded-full py-3.5 px-6 text-xs font-semibold uppercase tracking-wider transition-all ${
                  plan.popular
                    ? "bg-gold-gradient text-obsidian shadow-gold hover:brightness-105"
                    : "border border-borderline bg-obsidian/70 text-ivory hover:border-gold hover:text-gold"
                }`}
              >
                <span>{plan.ctaLabel}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
