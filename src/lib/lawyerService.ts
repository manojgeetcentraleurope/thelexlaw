import { supabase } from "@/integrations/supabase/client";
import type { QueryAnalysis } from "./queryAnalysis";

export type MatchTier = 'area_location' | 'location' | 'area' | 'any' | 'none';

export interface LawyerMatchResult {
  lawyers: Lawyer[];
  tier: MatchTier;
}

export interface Lawyer {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  whatsapp: string | null;
  city: string;
  state: string;
  bar_council_id: string | null;
  specializations: string[];
  experience_years: number;
  consultation_fee: number;
  bio: string | null;
  profile_image: string | null;
  is_verified: boolean;
  is_premium: boolean;
  priority_order?: number;
  is_mentor?: boolean;
}

/**
 * Fetch matching lawyers based on query analysis.
 * Returns the lawyers along with the tier that produced the match,
 * so the UI can communicate why these results were chosen.
 */
export async function fetchMatchingLawyers(analysis: QueryAnalysis): Promise<LawyerMatchResult> {
  const baseSelect = () =>
    supabase
      .from('lawyers')
      .select('*')
      .eq('is_verified', true)
      .eq('is_active', true);

  const orderAndLimit = (q: ReturnType<typeof baseSelect>) =>
    q
      .order('priority_order', { ascending: false })
      .order('is_premium', { ascending: false })
      .order('experience_years', { ascending: false })
      .limit(3);

  const run = async (q: ReturnType<typeof baseSelect>): Promise<Lawyer[]> => {
    const { data, error } = await orderAndLimit(q);
    if (error) {
      console.error('Error fetching lawyers:', error);
      return [];
    }
    return (data || []) as Lawyer[];
  };

  try {
    // Section 138 is a specialist handoff; never fall back to civil/property or location-only lawyers.
    if (analysis.specialistAreas?.length) {
      const specialistSelect = () => baseSelect().overlaps('specializations', analysis.specialistAreas ?? []);
      if (analysis.location) {
        const local = await run(specialistSelect().or(`city.ilike.%${analysis.location}%,state.ilike.%${analysis.location}%`));
        if (local.length) return { lawyers: local, tier: 'area_location' };
      }
      const specialists = await run(specialistSelect());
      return { lawyers: specialists, tier: specialists.length ? 'area' : 'none' };
    }
    // Tier 1: specialization + location (most specific)
    if (analysis.legalArea && analysis.location) {
      const tier1 = await run(
        baseSelect()
          .contains('specializations', [analysis.legalArea])
          .or(`city.ilike.%${analysis.location}%,state.ilike.%${analysis.location}%`)
      );
      if (tier1.length > 0) return { lawyers: tier1, tier: 'area_location' };
    }

    // Tier 2: location only (any specialization in user's city/state)
    if (analysis.location) {
      const tier2 = await run(
        baseSelect().or(
          `city.ilike.%${analysis.location}%,state.ilike.%${analysis.location}%`
        )
      );
      if (tier2.length > 0) return { lawyers: tier2, tier: 'location' };
    }

    // Tier 3: specialization only
    if (analysis.legalArea) {
      const tier3 = await run(
        baseSelect().contains('specializations', [analysis.legalArea])
      );
      if (tier3.length > 0) return { lawyers: tier3, tier: 'area' };
    }

    // Tier 4: any verified lawyers (so something always shows for legal queries)
    const any = await run(baseSelect());
    return { lawyers: any, tier: any.length > 0 ? 'any' : 'none' };
  } catch (err) {
    console.error('Failed to fetch lawyers:', err);
    return { lawyers: [], tier: 'none' };
  }
}

/**
 * Build a human-friendly label explaining why these lawyers were recommended.
 * Returns null when no contextual label is needed (exact match or no results).
 */
export function getMatchTierLabel(
  tier: MatchTier,
  analysis: QueryAnalysis
): string | null {
  const area = analysis.legalArea;
  const location = analysis.location;
  const areaText = area ? `top ${area} lawyers` : 'top lawyers';

  switch (tier) {
    case 'area_location':
      return null; // exact match — no disclaimer needed
    case 'location':
      return area
        ? `No verified ${area} specialist in ${location} yet — showing top lawyers in ${location}.`
        : null;
    case 'area':
      return location
        ? `No exact match in ${location} — showing ${areaText} nationwide.`
        : null;
    case 'any':
      return area || location
        ? `Showing top verified lawyers — refine your query for more specific matches.`
        : null;
    case 'none':
    default:
      return null;
  }
}

/**
 * Fetch lawyers available for student mentorship
 */
export async function fetchMentorLawyers(): Promise<Lawyer[]> {
  try {
    const { data, error } = await supabase
      .from('lawyers')
      .select('*')
      .eq('is_active', true)
      .eq('is_verified', true)
      .eq('is_mentor', true)
      .order('priority_order', { ascending: false })
      .order('experience_years', { ascending: false })
      .limit(3);

    if (error) {
      console.error('Error fetching mentors:', error);
      return [];
    }
    return (data || []) as Lawyer[];
  } catch (err) {
    console.error('Failed to fetch mentors:', err);
    return [];
  }
}

/**
 * Log a referral event for analytics
 */
export async function logReferralEvent(
  lawyerId: string | null,
  eventType: string,
  userQuery: string,
  analysis: QueryAnalysis
): Promise<void> {
  try {
    await supabase.from('chat_analytics').insert({
      lawyer_id: lawyerId,
      event_type: eventType,
      user_query: userQuery.slice(0, 500), // Limit query length
      detected_area: analysis.legalArea,
      detected_location: analysis.location,
      is_urgent: analysis.isUrgent
    });

    // If a specific lawyer was referred, increment their referral count
    if (lawyerId) {
      const { data: lawyer } = await supabase
        .from('lawyers')
        .select('ai_referrals')
        .eq('id', lawyerId)
        .single();

      if (lawyer) {
        await supabase
          .from('lawyers')
          .update({ ai_referrals: (lawyer.ai_referrals || 0) + 1 })
          .eq('id', lawyerId);
      }
    }
  } catch (err) {
    console.error('Failed to log referral:', err);
  }
}

/**
 * Generate WhatsApp link for a lawyer
 */
export function generateWhatsAppLink(lawyer: Lawyer, userQuery?: string): string {
  const phone = lawyer.whatsapp || lawyer.phone || '';
  const cleanPhone = phone.replace(/[^0-9]/g, '');
  
  const message = userQuery
    ? `Hi ${lawyer.name}, I found your profile on TheLexLaw. I need legal assistance regarding: ${userQuery.slice(0, 100)}...`
    : `Hi ${lawyer.name}, I found your profile on TheLexLaw and would like to consult with you.`;
  
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}

/**
 * Get default WhatsApp link (for generic referrals)
 */
export function getDefaultWhatsAppLink(): string {
  return 'https://wa.me/919910508972?text=Hi%2C%20I%20need%20legal%20assistance.%20I%20found%20your%20contact%20on%20TheLexLaw.';
}

/**
 * Display name for a lawyer, guaranteed to carry exactly one "Adv." prefix.
 * Some stored names already include "Adv."/"Advocate", so strip it first.
 */
export function formatLawyerName(name: string): string {
  const clean = (name || '').replace(/^\s*(adv\.?|advocate)\s+/i, '').trim();
  return `Adv. ${clean}`;
}

/** Name without any honorific prefix. */
export function stripAdvPrefix(name: string): string {
  return (name || '').replace(/^\s*(adv\.?|advocate)\s+/i, '').trim();
}
