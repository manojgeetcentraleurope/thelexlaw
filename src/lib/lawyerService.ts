import { supabase } from "@/integrations/supabase/client";
import type { QueryAnalysis } from "./queryAnalysis";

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
 * Fetch matching lawyers based on query analysis
 */
export async function fetchMatchingLawyers(analysis: QueryAnalysis): Promise<Lawyer[]> {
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
    // Tier 1: specialization + location (most specific)
    if (analysis.legalArea && analysis.location) {
      const tier1 = await run(
        baseSelect()
          .contains('specializations', [analysis.legalArea])
          .or(`city.ilike.%${analysis.location}%,state.ilike.%${analysis.location}%`)
      );
      if (tier1.length > 0) return tier1;
    }

    // Tier 2: location only (any specialization in user's city/state)
    if (analysis.location) {
      const tier2 = await run(
        baseSelect().or(
          `city.ilike.%${analysis.location}%,state.ilike.%${analysis.location}%`
        )
      );
      if (tier2.length > 0) return tier2;
    }

    // Tier 3: specialization only
    if (analysis.legalArea) {
      const tier3 = await run(
        baseSelect().contains('specializations', [analysis.legalArea])
      );
      if (tier3.length > 0) return tier3;
    }

    // Tier 4: any verified lawyers (so something always shows for legal queries)
    return await run(baseSelect());
  } catch (err) {
    console.error('Failed to fetch lawyers:', err);
    return [];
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
