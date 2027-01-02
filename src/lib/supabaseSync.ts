import { supabase } from './supabase';
import { getLanguageMeta } from './languages';
import { HouseholdMember, HouseholdProfile, Language, MobilityLevel, SupplyItem } from './types';

const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function generateFamilyCode(): string {
  let out = 'CA-';
  for (let i = 0; i < 4; i += 1) {
    out += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
  }
  return out;
}

export interface LoadedCloudState {
  exists: boolean;
  onboardingCompleted: boolean;
  displayName: string;
  language: Language;
  familyCode: string;
  age: number;
  livingAlone: boolean;
  hasPets: boolean;
  mobilityLevel: MobilityLevel;
  medicalConditions: string;
  mobilityNotes: string;
  cityId: string;
  cityName: string;
  members: HouseholdMember[];
  supplies: SupplyItem[];
}

export async function loadUserCloudData(userId: string): Promise<LoadedCloudState | null> {
  if (!supabase || !userId) return null;
  const [profileRes, membersRes, suppliesRes] = await Promise.all([
    supabase
      .from('profiles')
      .select(
        'user_id, display_name, language, family_code, age, living_alone, has_pets, mobility_level, medical_conditions, mobility_notes, city_id, city_name, onboarding_completed, profile_json'
      )
      .eq('user_id', userId)
      .maybeSingle(),
    supabase
      .from('household_members')
      .select('id, name, role, age, note, status, updated_at')
      .eq('user_id', userId)
      .order('updated_at', { ascending: true }),
    supabase
      .from('supplies')
      .select('items_json')
      .eq('user_id', userId)
      .maybeSingle(),
  ]);

  if (profileRes.error && membersRes.error && suppliesRes.error) {
    return null;
  }

  const p = profileRes.data;
  const members: HouseholdMember[] = Array.isArray(membersRes.data)
    ? membersRes.data.map((m) => ({
        id: String(m.id),
        name: String(m.name),
        role: (m.role as HouseholdMember['role']) || 'adult',
        age: Number(m.age) || 0,
        note: String(m.note || ''),
        status: (m.status as HouseholdMember['status']) || 'pending',
        updatedAt: String(m.updated_at || new Date().toISOString()),
      }))
    : [];

  const supplies: SupplyItem[] = Array.isArray(suppliesRes.data?.items_json)
    ? (suppliesRes.data!.items_json as SupplyItem[])
    : [];

  const rawLang = typeof p?.language === 'string' && p.language.trim() ? p.language : 'en';
  return {
    exists: Boolean(p),
    onboardingCompleted: Boolean(p?.onboarding_completed),
    displayName: String(p?.display_name || ''),
    language: getLanguageMeta(rawLang).code,
    familyCode: String(p?.family_code || generateFamilyCode()),
    age: Number(p?.age) || 0,
    livingAlone: Boolean(p?.living_alone),
    hasPets: Boolean(p?.has_pets),
    mobilityLevel: (p?.mobility_level as MobilityLevel) || 'independent',
    medicalConditions: String(p?.medical_conditions || ''),
    mobilityNotes: String(p?.mobility_notes || ''),
    cityId: String(p?.city_id || 'germany'),
    cityName: String(p?.city_name || 'Germany'),
    members,
    supplies,
  };
}

export async function saveUserCloudState(
  userId: string,
  payload: {
    displayName: string;
    language: Language;
    familyCode: string;
    profile: HouseholdProfile;
    supplies: SupplyItem[];
    onboardingCompleted: boolean;
  }
): Promise<{ ok: boolean; error?: string }> {
  if (!supabase || !userId) return { ok: false, error: 'Supabase not configured' };

  const cleanCode = /^[A-Z0-9-]{4,12}$/.test(payload.familyCode)
    ? payload.familyCode
    : generateFamilyCode();
  const safeAge =
    payload.profile.age >= 1 && payload.profile.age <= 120 ? Math.round(payload.profile.age) : null;

  const now = new Date().toISOString();
  const { error: profErr } = await supabase.from('profiles').upsert(
    {
      user_id: userId,
      display_name: payload.displayName.trim() || payload.profile.name?.trim() || 'User',
      language: payload.language,
      family_code: cleanCode,
      age: safeAge,
      living_alone: Boolean(payload.profile.livingAlone),
      has_pets: Boolean(payload.profile.hasPets),
      mobility_level: payload.profile.mobilityLevel || 'independent',
      medical_conditions: payload.profile.medicalConditions || '',
      mobility_notes: payload.profile.mobilityNotes || '',
      city_id: payload.profile.cityId || 'germany',
      city_name: payload.profile.city || 'Germany',
      onboarding_completed: payload.onboardingCompleted,
      profile_json: {
        lastStockCheck: payload.profile.lastStockCheck,
        checkIntervalDays: payload.profile.checkIntervalDays,
      },
      updated_at: now,
    },
    { onConflict: 'user_id' }
  );

  if (profErr) return { ok: false, error: profErr.message };

  const memberRows = payload.profile.members.map((m) => ({
    id: m.id,
    user_id: userId,
    name: m.name,
    role: m.role,
    age: Math.max(0, Math.min(120, Math.round(Number(m.age) || 0))),
    note: m.note || '',
    status: m.status,
    updated_at: m.updatedAt || now,
  }));

  if (memberRows.length > 0) {
    const { error: memErr } = await supabase
      .from('household_members')
      .upsert(memberRows, { onConflict: 'user_id,id' });
    if (memErr) return { ok: false, error: memErr.message };
  }

  const { data: existingIds } = await supabase
    .from('household_members')
    .select('id')
    .eq('user_id', userId);
  const keepSet = new Set(memberRows.map((m) => m.id));
  const staleIds = (existingIds || []).map((r) => String(r.id)).filter((id) => !keepSet.has(id));
  if (staleIds.length > 0) {
    await supabase.from('household_members').delete().eq('user_id', userId).in('id', staleIds);
  }

  const { error: supErr } = await supabase.from('supplies').upsert(
    {
      user_id: userId,
      items_json: payload.supplies,
      updated_at: now,
    },
    { onConflict: 'user_id' }
  );
  if (supErr) return { ok: false, error: supErr.message };

  await supabase.from('family_rooms').upsert(
    {
      code: cleanCode,
      owner_id: userId,
      members_json: payload.profile.members,
      updated_at: now,
    },
    { onConflict: 'code' }
  );

  return { ok: true };
}
