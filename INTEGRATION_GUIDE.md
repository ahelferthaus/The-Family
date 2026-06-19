# The Family OS — Integration Guide

## Connecting Supabase, Authentication, and Real Persistence

This guide walks you through replacing the mock data with a real Supabase backend, step by step. Follow in order — each section builds on the previous.

---

## Table of Contents

1. [Supabase Setup](#1-supabase-setup)
2. [Database Schema](#2-database-schema)
3. [Environment Configuration](#3-environment-configuration)
4. [Authentication](#4-authentication)
5. [Data Layer (API)](#5-data-layer-api)
6. [Replacing Mock Data](#6-replacing-mock-data)
7. [Row Level Security](#7-row-level-security)
8. [Realtime Subscriptions](#8-realtime-subscriptions)
9. [Storage (Images/Documents)](#9-storage-imagesdocuments)
10. [Edge Functions (AI, Cron Jobs)](#10-edge-functions-ai-cron-jobs)
11. [Testing](#11-testing)
12. [Deployment Checklist](#12-deployment-checklist)

---

## 1. Supabase Setup

### 1.1 Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) and sign up/login
2. Click "New Project"
3. Name it: `the-family-os`
4. Choose a region close to your users (e.g., `us-east-1`)
5. Set a secure database password (save it in a password manager)
6. Wait for the project to provision (~2 minutes)

### 1.2 Get Your API Keys

1. In your project dashboard, go to **Project Settings** (gear icon) → **API**
2. Copy these values:
   - **Project URL**: `https://<project-ref>.supabase.co`
   - **anon public** API key: starts with `eyJ...`
   - **service_role** secret key: starts with `eyJ...` (keep this secret!)

3. The project reference is in the URL: `https://<project-ref>.supabase.co`

### 1.3 Install Supabase Client

```bash
cd /path/to/The-Family
npm install @supabase/supabase-js
```

---

## 2. Database Schema

### 2.1 Run the Schema

1. In Supabase dashboard, go to **SQL Editor** (left sidebar)
2. Click **New Query**
3. Open `schema.sql` from this repo and copy the entire contents
4. Paste into the SQL Editor
5. Click **Run**
6. Verify: Go to **Table Editor** — you should see all 19 tables

### 2.2 Verify Tables Created

You should see these tables:
- `families`
- `family_members`
- `allowance_rules`
- `transactions`
- `savings_goals`
- `chores`
- `chore_completions`
- `goals`
- `goal_milestones`
- `classes`
- `assignments`
- `sports`
- `sports_events`
- `college_schools`
- `calendar_events`
- `requests`
- `family_meetings`
- `achievements`
- `notes`

---

## 3. Environment Configuration

### 3.1 Create Environment File

```bash
cp .env.example .env
```

Add these variables:

```env
# Supabase
VITE_SUPABASE_URL=https://<your-project-ref>.supabase.co
VITE_SUPABASE_ANON_KEY=<your-anon-public-key>

# Optional: For server-side operations
SUPABASE_SERVICE_ROLE_KEY=<your-service-role-key>

# Optional: AI (for Phase 5)
OPENAI_API_KEY=<your-openai-api-key>
```

### 3.2 Add Type Declarations

Create `src/env.d.ts`:

```typescript
/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL: string
  readonly VITE_SUPABASE_ANON_KEY: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
```

### 3.3 Create Supabase Client

Create `src/lib/supabase.ts`:

```typescript
import { createClient } from '@supabase/supabase-js'
import type { Database } from '@/types/database' // You'll generate this

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
  },
})

// Helper: Get current user
export async function getCurrentUser() {
  const { data: { user } } = await supabase.auth.getUser()
  return user
}

// Helper: Get current session
export async function getCurrentSession() {
  const { data: { session } } = await supabase.auth.getSession()
  return session
}
```

### 3.4 Generate TypeScript Types

```bash
# Install Supabase CLI if you haven't
npm install -g supabase

# Login
supabase login

# Link your project
supabase link --project-ref <your-project-ref>

# Generate types
supabase gen types typescript --linked > src/types/database.ts
```

---

## 4. Authentication

### 4.1 Configure OAuth Providers

In Supabase dashboard:

1. Go to **Authentication** → **Providers**
2. Enable **Google**:
   - Get credentials from [Google Cloud Console](https://console.cloud.google.com/)
   - Create OAuth 2.0 credentials
   - Add authorized redirect URI: `https://<project-ref>.supabase.co/auth/v1/callback`
   - Copy Client ID and Secret to Supabase
3. Enable **Apple** (for iPhone app later):
   - Requires Apple Developer account
   - Configure Sign in with Apple
4. Enable **Email** (passwordless magic link recommended):
   - Go to **Authentication** → **Email Templates**
   - Customize the magic link email

### 4.2 Build Auth Components

Create `src/hooks/useAuth.ts`:

```typescript
import { useEffect, useState, createContext, useContext } from 'react'
import { supabase } from '@/lib/supabase'
import type { User } from '@supabase/supabase-js'

interface AuthContextType {
  user: User | null
  member: FamilyMember | null  // Your family member record
  isLoading: boolean
  isParent: boolean
  signInWithGoogle: () => Promise<void>
  signInWithEmail: (email: string) => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [member, setMember] = useState<FamilyMember | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Check current session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      if (session?.user) {
        fetchMember(session.user.id)
      } else {
        setIsLoading(false)
      }
    })

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setUser(session?.user ?? null)
        if (session?.user) {
          await fetchMember(session.user.id)
        } else {
          setMember(null)
          setIsLoading(false)
        }
      }
    )

    return () => subscription.unsubscribe()
  }, [])

  async function fetchMember(userId: string) {
    const { data } = await supabase
      .from('family_members')
      .select('*, family:families(*)')
      .eq('user_id', userId)
      .single()
    setMember(data)
    setIsLoading(false)
  }

  async function signInWithGoogle() {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    })
  }

  async function signInWithEmail(email: string) {
    await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    })
  }

  async function signOut() {
    await supabase.auth.signOut()
  }

  return (
    <AuthContext.Provider value={{
      user,
      member,
      isLoading,
      isParent: member?.role === 'parent',
      signInWithGoogle,
      signInWithEmail,
      signOut,
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
```

### 4.3 Onboarding Flow

First-time users need to either:
1. **Create a family** (first parent) → enter family name → get invite code
2. **Join a family** (everyone else) → enter invite code → set up profile

Create `src/pages/Onboarding.tsx`:

```typescript
// This page handles:
// 1. Check if user has a family_members record
// 2. If not, show "Create Family" or "Join Family" options
// 3. On create: insert into families → get invite_code → insert family_members as parent
// 4. On join: validate invite_code → insert family_members as teen/child
```

### 4.4 Protect Routes

Update `src/App.tsx` to wrap routes:

```tsx
import { AuthProvider, useAuth } from '@/hooks/useAuth'

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth()
  
  if (isLoading) return <LoadingScreen />
  if (!user) return <Navigate to="/login" replace />
  
  return <>{children}</>
}

// In your routes:
<Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
  <Route index element={<Home />} />
  {/* ... all protected routes */}
</Route>
<Route path="/login" element={<LoginPage />} />
<Route path="/onboarding" element={<Onboarding />} />
```

---

## 5. Data Layer (API)

### 5.1 Create API Modules

Create `src/api/` directory with domain-specific query files:

```typescript
// src/api/family.ts
import { supabase } from '@/lib/supabase'

export async function getFamily(familyId: string) {
  const { data, error } = await supabase
    .from('families')
    .select('*')
    .eq('id', familyId)
    .single()
  
  if (error) throw error
  return data
}

export async function createFamily(name: string) {
  const { data, error } = await supabase
    .from('families')
    .insert({ name })
    .select()
    .single()
  
  if (error) throw error
  return data
}

// src/api/members.ts
export async function getFamilyMembers(familyId: string) {
  const { data, error } = await supabase
    .from('family_members')
    .select('*')
    .eq('family_id', familyId)
    .eq('is_active', true)
  
  if (error) throw error
  return data
}

// src/api/transactions.ts
export async function getMemberTransactions(memberId: string) {
  const { data, error } = await supabase
    .from('transactions')
    .select('*')
    .eq('member_id', memberId)
    .order('created_at', { ascending: false })
  
  if (error) throw error
  return data
}

export async function createTransaction(transaction: InsertTransaction) {
  const { data, error } = await supabase
    .from('transactions')
    .insert(transaction)
    .select()
    .single()
  
  if (error) throw error
  return data
}

// ... similar for all other tables
```

### 5.2 Create React Query Hooks (Recommended)

Install TanStack Query for caching and state management:

```bash
npm install @tanstack/react-query @tanstack/react-query-devtools
```

Create `src/hooks/useTransactions.ts`:

```typescript
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getMemberTransactions, createTransaction } from '@/api/transactions'

export function useTransactions(memberId: string) {
  return useQuery({
    queryKey: ['transactions', memberId],
    queryFn: () => getMemberTransactions(memberId),
    enabled: !!memberId,
  })
}

export function useCreateTransaction() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: createTransaction,
    onSuccess: (data) => {
      // Invalidate and refetch
      queryClient.invalidateQueries({ queryKey: ['transactions', data.member_id] })
      queryClient.invalidateQueries({ queryKey: ['member', data.member_id] })
    },
  })
}
```

---

## 6. Replacing Mock Data

### 6.1 Migration Strategy

Don't replace everything at once. Migrate page by page:

1. **Home Dashboard** — Read-only summary (easiest)
2. **Money** — CRUD operations (transactions, goals)
3. **Chores** — Status updates, completions
4. **Goals** — CRUD with milestones
5. **Calendar** — Event CRUD
6. **Requests** — Approval workflow
7. **Meetings** — Structured data entry
8. **School/Sports/College** — Reference data

### 6.2 Example: Money Page Migration

**Before (mock):**
```tsx
import { mockTransactions, mockSavingsGoals } from '@/data/mockData'

function MoneyPage() {
  const transactions = mockTransactions
  const goals = mockSavingsGoals
  // ... render
}
```

**After (Supabase):**
```tsx
import { useAuth } from '@/hooks/useAuth'
import { useTransactions } from '@/hooks/useTransactions'
import { useSavingsGoals } from '@/hooks/useSavingsGoals'

function MoneyPage() {
  const { member } = useAuth()
  const { data: transactions, isLoading } = useTransactions(member?.id)
  const { data: goals } = useSavingsGoals(member?.id)
  
  if (isLoading) return <SkeletonLoader />
  
  // ... render with real data
}
```

### 6.3 Optimistic Updates

For better UX, use optimistic updates:

```typescript
export function useCompleteChore() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: completeChore,
    // Optimistically update
    onMutate: async (choreId) => {
      await queryClient.cancelQueries({ queryKey: ['chores'] })
      const previousChores = queryClient.getQueryData(['chores'])
      
      queryClient.setQueryData(['chores'], (old) =>
        old?.map((c) => c.id === choreId ? { ...c, status: 'completed' } : c)
      )
      
      return { previousChores }
    },
    // Rollback on error
    onError: (err, choreId, context) => {
      queryClient.setQueryData(['chores'], context?.previousChores)
    },
    // Refetch after either way
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['chores'] })
    },
  })
}
```

---

## 7. Row Level Security

The schema includes RLS policies. Here's how they work:

### 7.1 How RLS Works

Every query is checked against policies:
- `SELECT`: Can this user read this row?
- `INSERT`: Can this user create this row?
- `UPDATE`: Can this user modify this row?
- `DELETE`: Can this user delete this row?

### 7.2 Testing RLS

In Supabase SQL Editor:

```sql
-- Test as anon user (should return empty)
SET ROLE anon;
SELECT * FROM transactions;

-- Test as authenticated user (should return family data)
-- (This requires setting auth.uid() in the test context)
```

### 7.3 Custom RLS Policies

Add more policies as needed:

```sql
-- Example: Teens can only see their own transactions, parents see all family transactions
CREATE POLICY "Teens see own transactions" ON transactions
    FOR SELECT USING (
        member_id IN (
            SELECT id FROM family_members WHERE user_id = auth.uid()
        )
    );

CREATE POLICY "Parents see all family transactions" ON transactions
    FOR SELECT USING (
        family_id IN (
            SELECT family_id FROM family_members 
            WHERE user_id = auth.uid() AND role = 'parent'
        )
    );
```

---

## 8. Realtime Subscriptions

### 8.1 Subscribe to Changes

```typescript
import { useEffect } from 'react'
import { supabase } from '@/lib/supabase'

function useRealtimeTransactions(memberId: string, onChange: () => void) {
  useEffect(() => {
    const channel = supabase
      .channel('transactions')
      .on(
        'postgres_changes',
        {
          event: '*', // INSERT, UPDATE, DELETE
          schema: 'public',
          table: 'transactions',
          filter: `member_id=eq.${memberId}`,
        },
        (payload) => {
          console.log('Transaction changed:', payload)
          onChange()
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [memberId, onChange])
}
```

### 8.2 When to Use Realtime

Enable for:
- New transactions (allowance updates)
- Chore status changes
- New requests/approvals
- Meeting status
- New notes

Don't enable for (too noisy):
- Large reference tables
- Historical data
- Analytics

---

## 9. Storage (Images/Documents)

### 9.1 Create Buckets

In Supabase dashboard:
1. Go to **Storage** → **New Bucket**
2. Create `avatars` — public, 2MB max, images only
3. Create `documents` — private, 10MB max
4. Create `highlights` — public, 50MB max, videos

### 9.2 Upload Files

```typescript
import { supabase } from '@/lib/supabase'

export async function uploadAvatar(file: File, memberId: string) {
  const filePath = `${memberId}/${Date.now()}-${file.name}`
  
  const { data, error } = await supabase.storage
    .from('avatars')
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: true,
    })
  
  if (error) throw error
  
  // Get public URL
  const { data: { publicUrl } } = supabase.storage
    .from('avatars')
    .getPublicUrl(filePath)
  
  // Update member record
  await supabase
    .from('family_members')
    .update({ avatar_url: publicUrl })
    .eq('id', memberId)
  
  return publicUrl
}
```

---

## 10. Edge Functions (AI, Cron Jobs)

### 10.1 Setup Edge Functions

```bash
# Install Supabase CLI (if not already)
npm install -g supabase

# Create a function
supabase functions new weekly-allowance

# Deploy
supabase functions deploy weekly-allowance
```

### 10.2 Weekly Allowance Cron Job

Create `supabase/functions/weekly-allowance/index.ts`:

```typescript
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

Deno.serve(async (req) => {
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  )

  // Get all active allowance rules for today
  const today = new Date().getDay() // 0 = Sunday
  const { data: rules } = await supabase
    .from('allowance_rules')
    .select('*, member:family_members(*)')
    .eq('is_active', true)
    .eq('day_of_week', today)

  for (const rule of rules || []) {
    // Calculate amount
    const age = new Date().getFullYear() - new Date(rule.member.date_of_birth).getFullYear()
    const amount = rule.base_amount + (rule.age_multiplier * age)
    
    // Create transaction
    await supabase.from('transactions').insert({
      family_id: rule.member.family_id,
      member_id: rule.member.id,
      type: 'allowance',
      status: rule.auto_approve ? 'completed' : 'pending',
      amount: amount,
      description: `Weekly allowance — ${rule.name}`,
      bucket: 'spending',
    })
  }

  return new Response(JSON.stringify({ processed: rules?.length || 0 }))
})
```

### 10.3 AI Assistant Edge Function

Create `supabase/functions/ai-assistant/index.ts`:

```typescript
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

Deno.serve(async (req) => {
  const { message, familyId, memberId } = await req.json()
  
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  )

  // Fetch family context (recent transactions, goals, etc.)
  const [transactions, goals, events] = await Promise.all([
    supabase.from('transactions').select('*').eq('family_id', familyId).order('created_at', { ascending: false }).limit(20),
    supabase.from('goals').select('*').eq('family_id', familyId),
    supabase.from('calendar_events').select('*').eq('family_id', familyId).gte('start_time', new Date().toISOString()).limit(10),
  ])

  // Build context for LLM
  const context = {
    recentTransactions: transactions.data,
    activeGoals: goals.data?.filter(g => g.status === 'active'),
    upcomingEvents: events.data,
  }

  // Call OpenAI
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${Deno.env.get('OPENAI_API_KEY')}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: `You are a warm, supportive family assistant. You help families with scheduling, budgeting, goal-setting, and communication. You have access to: ${JSON.stringify(context)}. Be concise and actionable.`
        },
        { role: 'user', content: message }
      ],
    }),
  })

  const aiResponse = await response.json()
  
  return new Response(JSON.stringify({
    reply: aiResponse.choices[0].message.content,
  }))
})
```

---

## 11. Testing

### 11.1 Test Data

Seed test data:

```sql
-- Run this in Supabase SQL Editor to add test data
-- after you've set up auth and created a user

INSERT INTO families (name, invite_code) 
VALUES ('Test Family', 'TEST2024');

-- Then add family_members linked to your auth user
-- (Get your user ID from Supabase Auth → Users)
INSERT INTO family_members (family_id, user_id, role, first_name, last_name, email, weekly_allowance, savings_rate, giving_rate)
VALUES 
  ('<family-id>', '<your-auth-user-id>', 'parent', 'Mom', 'Hartley', 'mom@example.com', 0, 0, 0),
  ('<family-id>', null, 'teen', 'Ethan', 'Hartley', null, 25.00, 0.20, 0.10),
  ('<family-id>', null, 'teen', 'Livvy', 'Hartley', null, 20.00, 0.20, 0.10);
```

### 11.2 Test Checklist

- [ ] Sign up with Google OAuth
- [ ] Create a family
- [ ] Join a family with invite code
- [ ] View dashboard with real data
- [ ] Add a transaction
- [ ] Complete a chore
- [ ] Create a goal
- [ ] Submit a request
- [ ] Approve a request (as parent)
- [ ] Create a calendar event
- [ ] Start a family meeting
- [ ] Test RLS (user A can't see user B's data)
- [ ] Test realtime (open two browsers, see changes sync)

---

## 12. Deployment Checklist

### Before Going Live

- [ ] All RLS policies tested and working
- [ ] OAuth providers configured for production URLs
- [ ] Environment variables set in Vercel/Netlify
- [ ] Database backups enabled (Supabase does this automatically)
- [ ] Rate limiting configured (Supabase has built-in limits)
- [ ] Error tracking set up (Sentry recommended)
- [ ] Analytics set up (Plausible or PostHog)
- [ ] PWA manifest configured
- [ ] Service worker for offline support
- [ ] Terms of service and privacy policy pages
- [ ] SSL certificate (automatic with Vercel/Supabase)

### Performance

- [ ] Enable Supabase connection pooling
- [ ] Set up CDN for images (Supabase Storage has this built-in)
- [ ] Implement pagination for large lists
- [ ] Use React Query caching effectively
- [ ] Lazy load heavy components
- [ ] Optimize bundle size (code splitting)

### Monitoring

- [ ] Supabase dashboard monitoring
- [ ] Set up alerts for high error rates
- [ ] Monitor database size and connection usage
- [ ] Track user engagement (active families, retention)

---

## Common Issues & Solutions

### "RLS policy violation"
→ Check that the user has a `family_members` record linked to their `auth.uid()`

### "Realtime not working"
→ Verify the table is added to the `supabase_realtime` publication

### "Auth session not persisting"
→ Check `persistSession: true` in Supabase client config

### "CORS errors"
→ Add your frontend URL to Supabase CORS origins: Settings → API → CORS

### "Slow queries"
→ Check that indexes are created (see schema.sql) → Use Supabase Query Performance tool

---

## Next Steps After Integration

1. **Migrate all pages** from mock data to Supabase (prioritize: Home, Money, Chores)
2. **Add notifications** (web push for new requests, approvals)
3. **Set up cron jobs** (weekly allowance, recurring chores)
4. **Build the AI assistant** (Edge Functions + OpenAI)
5. **Add offline support** (service worker, local cache)
6. **Build the iPhone app** (Expo + React Native)

---

## Resources

- [Supabase Docs](https://supabase.com/docs)
- [Supabase Auth Guide](https://supabase.com/docs/guides/auth)
- [Supabase RLS Guide](https://supabase.com/docs/guides/database/postgres/row-level-security)
- [Supabase Realtime](https://supabase.com/docs/guides/realtime)
- [Supabase Edge Functions](https://supabase.com/docs/guides/functions)
- [TanStack Query Docs](https://tanstack.com/query/latest)
- [The Family OS Schema](schema.sql)
