-- ============================================
-- THE FAMILY OS — Supabase Database Schema
-- ============================================
-- This schema is designed for Supabase (PostgreSQL + Auth)
-- Run this in the Supabase SQL Editor to create all tables,
-- relationships, Row Level Security (RLS) policies, and indexes.
--
-- Tables: 18 core tables + auth handled by Supabase Auth
-- Extensions: uuid-ossp (for gen_random_uuid())
-- ============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- 1. FAMILIES
-- ============================================
CREATE TABLE families (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name            TEXT NOT NULL DEFAULT 'My Family',
    invite_code     TEXT UNIQUE,
    timezone        TEXT DEFAULT 'America/New_York',
    currency        TEXT DEFAULT 'USD',
    weekly_meeting_day INTEGER DEFAULT 0, -- 0=Sunday, 6=Saturday
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- 2. FAMILY MEMBERS (linked to Supabase Auth)
-- ============================================
CREATE TYPE user_role AS ENUM ('parent', 'teen', 'child');

CREATE TABLE family_members (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    family_id       UUID NOT NULL REFERENCES families(id) ON DELETE CASCADE,
    user_id         UUID REFERENCES auth.users(id) ON DELETE SET NULL, -- Supabase Auth user
    role            user_role NOT NULL DEFAULT 'teen',
    first_name      TEXT NOT NULL,
    last_name       TEXT,
    display_name    TEXT,
    email           TEXT,
    avatar_url      TEXT,
    date_of_birth   DATE,
    school_grade    INTEGER,
    color           TEXT DEFAULT '#4A7CFF', -- accent color for this member
    weekly_allowance DECIMAL(10,2) DEFAULT 0,
    savings_rate    DECIMAL(5,2) DEFAULT 0.20, -- 20% to savings
    giving_rate     DECIMAL(5,2) DEFAULT 0.10, -- 10% to giving
    is_active       BOOLEAN DEFAULT TRUE,
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- 3. ALLOWANCE RULES / TEMPLATES
-- ============================================
CREATE TABLE allowance_rules (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    family_id       UUID NOT NULL REFERENCES families(id) ON DELETE CASCADE,
    name            TEXT NOT NULL,
    description     TEXT,
    base_amount     DECIMAL(10,2) NOT NULL DEFAULT 0,
    age_multiplier  DECIMAL(5,2) DEFAULT 0, -- extra per year of age
    chore_bonus_rate DECIMAL(5,2) DEFAULT 0, -- bonus per completed chore
    frequency       TEXT DEFAULT 'weekly', -- weekly, biweekly, monthly
    day_of_week     INTEGER DEFAULT 0, -- 0=Sunday
    auto_approve    BOOLEAN DEFAULT FALSE,
    requires_parent_approval BOOLEAN DEFAULT TRUE,
    is_active       BOOLEAN DEFAULT TRUE,
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- 4. TRANSACTIONS (ledger)
-- ============================================
CREATE TYPE transaction_type AS ENUM ('allowance', 'chore_payment', 'bonus', 'penalty', 'spending', 'savings_deposit', 'savings_withdrawal', 'giving', 'transfer', 'purchase', 'refund');
CREATE TYPE transaction_status AS ENUM ('pending', 'approved', 'denied', 'completed');

CREATE TABLE transactions (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    family_id       UUID NOT NULL REFERENCES families(id) ON DELETE CASCADE,
    member_id       UUID NOT NULL REFERENCES family_members(id) ON DELETE CASCADE,
    type            transaction_type NOT NULL,
    status          transaction_status DEFAULT 'pending',
    amount          DECIMAL(10,2) NOT NULL,
    description     TEXT NOT NULL,
    category        TEXT,
    bucket          TEXT DEFAULT 'spending', -- spending, savings, giving
    related_member_id UUID REFERENCES family_members(id), -- for transfers between members
    approved_by     UUID REFERENCES family_members(id),
    approved_at     TIMESTAMPTZ,
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- 5. SAVINGS GOALS
-- ============================================
CREATE TYPE goal_status AS ENUM ('active', 'paused', 'completed', 'cancelled');

CREATE TABLE savings_goals (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    family_id       UUID NOT NULL REFERENCES families(id) ON DELETE CASCADE,
    member_id       UUID NOT NULL REFERENCES family_members(id) ON DELETE CASCADE,
    name            TEXT NOT NULL,
    description     TEXT,
    target_amount   DECIMAL(10,2) NOT NULL,
    current_amount  DECIMAL(10,2) DEFAULT 0,
    image_url       TEXT,
    deadline        DATE,
    status          goal_status DEFAULT 'active',
    auto_save_percentage DECIMAL(5,2) DEFAULT 0, -- auto-save X% of allowance
    parent_match_percentage DECIMAL(5,2) DEFAULT 0, -- parent matches Y%
    completed_at    TIMESTAMPTZ,
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- 6. CHORES
-- ============================================
CREATE TYPE chore_frequency AS ENUM ('daily', 'weekly', 'biweekly', 'monthly', 'one_time');
CREATE TYPE chore_difficulty AS ENUM ('easy', 'medium', 'hard');
CREATE TYPE chore_status AS ENUM ('pending', 'in_progress', 'completed', 'verified', 'overdue');

CREATE TABLE chores (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    family_id       UUID NOT NULL REFERENCES families(id) ON DELETE CASCADE,
    title           TEXT NOT NULL,
    description     TEXT,
    assigned_to     UUID REFERENCES family_members(id),
    frequency       chore_frequency DEFAULT 'weekly',
    difficulty      chore_difficulty DEFAULT 'medium',
    base_reward     DECIMAL(10,2) DEFAULT 0,
    day_of_week     INTEGER, -- 0=Sunday
    due_time        TIME,
    status          chore_status DEFAULT 'pending',
    streak_count    INTEGER DEFAULT 0,
    last_completed  TIMESTAMPTZ,
    verified_by     UUID REFERENCES family_members(id),
    verified_at     TIMESTAMPTZ,
    consequence     TEXT,
    is_bonus        BOOLEAN DEFAULT FALSE,
    is_active       BOOLEAN DEFAULT TRUE,
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- 7. CHORE COMPLETIONS (history)
-- ============================================
CREATE TABLE chore_completions (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    chore_id        UUID NOT NULL REFERENCES chores(id) ON DELETE CASCADE,
    member_id       UUID NOT NULL REFERENCES family_members(id),
    completed_at    TIMESTAMPTZ DEFAULT NOW(),
    verified_by     UUID REFERENCES family_members(id),
    verified_at     TIMESTAMPTZ,
    reward_amount   DECIMAL(10,2),
    notes           TEXT,
    week_of         DATE NOT NULL -- the week this completion belongs to
);

-- ============================================
-- 8. GOALS (life/school/sports goals)
-- ============================================
CREATE TYPE goal_category AS ENUM ('school', 'sports', 'fitness', 'college', 'money', 'reading', 'habits', 'health', 'friendships', 'personal_project', 'travel', 'life_skills');

CREATE TABLE goals (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    family_id       UUID NOT NULL REFERENCES families(id) ON DELETE CASCADE,
    member_id       UUID NOT NULL REFERENCES family_members(id) ON DELETE CASCADE,
    title           TEXT NOT NULL,
    description     TEXT,
    why_it_matters  TEXT,
    category        goal_category NOT NULL,
    status          goal_status DEFAULT 'active',
    deadline        DATE,
    reward          TEXT,
    reflection      TEXT,
    progress_percentage INTEGER DEFAULT 0,
    parent_notes    TEXT,
    completed_at    TIMESTAMPTZ,
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- 9. GOAL MILESTONES
-- ============================================
CREATE TABLE goal_milestones (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    goal_id         UUID NOT NULL REFERENCES goals(id) ON DELETE CASCADE,
    title           TEXT NOT NULL,
    is_completed    BOOLEAN DEFAULT FALSE,
    completed_at    TIMESTAMPTZ,
    sort_order      INTEGER DEFAULT 0,
    created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- 10. CLASSES / COURSES
-- ============================================
CREATE TABLE classes (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    family_id       UUID NOT NULL REFERENCES families(id) ON DELETE CASCADE,
    member_id       UUID NOT NULL REFERENCES family_members(id) ON DELETE CASCADE,
    name            TEXT NOT NULL,
    teacher_name    TEXT,
    teacher_email   TEXT,
    teacher_notes   TEXT,
    grade_level     TEXT, -- e.g., "11th", "9th"
    schedule        TEXT, -- e.g., "M/W/F 9:00-9:50"
    room            TEXT,
    current_grade   TEXT, -- A, B+, etc.
    grade_percentage DECIMAL(5,2),
    credits         DECIMAL(3,1) DEFAULT 1.0,
    color           TEXT DEFAULT '#8E6BC9',
    is_active       BOOLEAN DEFAULT TRUE,
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- 11. ASSIGNMENTS
-- ============================================
CREATE TYPE assignment_status AS ENUM ('not_started', 'in_progress', 'submitted', 'graded', 'late');

CREATE TABLE assignments (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    class_id        UUID REFERENCES classes(id) ON DELETE SET NULL,
    family_id       UUID NOT NULL REFERENCES families(id) ON DELETE CASCADE,
    member_id       UUID NOT NULL REFERENCES family_members(id) ON DELETE CASCADE,
    title           TEXT NOT NULL,
    description     TEXT,
    status          assignment_status DEFAULT 'not_started',
    due_date        TIMESTAMPTZ,
    grade           TEXT,
    max_points      INTEGER,
    earned_points   INTEGER,
    priority        TEXT DEFAULT 'normal', -- low, normal, high, urgent
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- 12. SPORTS ACTIVITIES
-- ============================================
CREATE TABLE sports (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    family_id       UUID NOT NULL REFERENCES families(id) ON DELETE CASCADE,
    member_id       UUID NOT NULL REFERENCES family_members(id) ON DELETE CASCADE,
    sport_name      TEXT NOT NULL, -- Soccer, Volleyball, etc.
    team_name       TEXT,
    team_level      TEXT, -- Varsity, JV, Club, Rec
    position        TEXT,
    jersey_number   INTEGER,
    season          TEXT, -- Fall 2024, Spring 2025
    coach_name      TEXT,
    coach_email     TEXT,
    coach_phone     TEXT,
    goals_stat      INTEGER DEFAULT 0,
    assists_stat    INTEGER DEFAULT 0,
    games_played    INTEGER DEFAULT 0,
    practice_streak INTEGER DEFAULT 0,
    is_active       BOOLEAN DEFAULT TRUE,
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- 13. SPORTS EVENTS (games, practices, camps)
-- ============================================
CREATE TYPE sports_event_type AS ENUM ('game', 'practice', 'tournament', 'camp', 'clinic', 'scrimmage', 'tryout');

CREATE TABLE sports_events (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sport_id        UUID NOT NULL REFERENCES sports(id) ON DELETE CASCADE,
    family_id       UUID NOT NULL REFERENCES families(id) ON DELETE CASCADE,
    event_type      sports_event_type NOT NULL,
    title           TEXT NOT NULL,
    opponent        TEXT,
    location        TEXT,
    event_date      TIMESTAMPTZ NOT NULL,
    duration_minutes INTEGER,
    result          TEXT, -- W 3-1, L 1-2, etc.
    stats_summary   TEXT,
    notes           TEXT,
    created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- 14. COLLEGE SCHOOLS (college planning CRM)
-- ============================================
CREATE TYPE application_status AS ENUM ('interested', 'visiting', 'applying', 'applied', 'deferred', 'waitlisted', 'accepted', 'rejected', 'committed');

CREATE TABLE college_schools (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    family_id       UUID NOT NULL REFERENCES families(id) ON DELETE CASCADE,
    member_id       UUID NOT NULL REFERENCES family_members(id) ON DELETE CASCADE,
    school_name     TEXT NOT NULL,
    location        TEXT,
    type            TEXT, -- Public, Private, Liberal Arts, etc.
    application_status application_status DEFAULT 'interested',
    fit_score       INTEGER, -- 1-10
    interest_score  INTEGER, -- 1-10
    probability_score INTEGER, -- 1-100 estimated acceptance %
    is_reach        BOOLEAN DEFAULT FALSE,
    is_target       BOOLEAN DEFAULT FALSE,
    is_safety       BOOLEAN DEFAULT FALSE,
    has_legacy      BOOLEAN DEFAULT FALSE,
    has_relationship BOOLEAN DEFAULT FALSE,
    relationship_notes TEXT,
    estimated_cost  DECIMAL(10,2),
    scholarship_opps TEXT,
    campus_visit_date DATE,
    visit_notes     TEXT,
    application_deadline DATE,
    decision_date   DATE,
    essay_prompt    TEXT,
    essay_status    TEXT DEFAULT 'not_started', -- not_started, drafting, review, complete
    essay_word_count INTEGER,
    next_actions    TEXT,
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- 15. CALENDAR EVENTS
-- ============================================
CREATE TYPE event_category AS ENUM ('school', 'sports', 'travel', 'medical', 'chore', 'deadline', 'family', 'parent_travel', 'meeting', 'birthday', 'other');

CREATE TABLE calendar_events (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    family_id       UUID NOT NULL REFERENCES families(id) ON DELETE CASCADE,
    title           TEXT NOT NULL,
    description     TEXT,
    category        event_category DEFAULT 'family',
    start_time      TIMESTAMPTZ NOT NULL,
    end_time        TIMESTAMPTZ,
    location        TEXT,
    is_all_day      BOOLEAN DEFAULT FALSE,
    is_recurring    BOOLEAN DEFAULT FALSE,
    recurrence_rule TEXT, -- RRULE format or simple description
    assigned_members UUID[], -- array of member IDs
    created_by      UUID REFERENCES family_members(id),
    reminder_minutes INTEGER DEFAULT 15,
    google_event_id TEXT, -- for future Google Calendar sync
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- 16. REQUESTS & APPROVALS
-- ============================================
CREATE TYPE request_type AS ENUM ('money', 'purchase', 'ride', 'schedule_change', 'sleepover', 'activity_registration', 'travel_item', 'school_supplies', 'other');
CREATE TYPE request_status AS ENUM ('pending', 'approved', 'denied', 'needs_more_info', 'escalated');

CREATE TABLE requests (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    family_id       UUID NOT NULL REFERENCES families(id) ON DELETE CASCADE,
    requester_id    UUID NOT NULL REFERENCES family_members(id),
    type            request_type NOT NULL,
    title           TEXT NOT NULL,
    description     TEXT,
    amount          DECIMAL(10,2),
    status          request_status DEFAULT 'pending',
    reviewed_by     UUID REFERENCES family_members(id),
    reviewed_at     TIMESTAMPTZ,
    parent_comment  TEXT,
    kid_response    TEXT,
    due_date        DATE,
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- 17. FAMILY MEETINGS
-- ============================================
CREATE TYPE meeting_status AS ENUM ('scheduled', 'in_progress', 'completed', 'cancelled');

CREATE TABLE family_meetings (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    family_id       UUID NOT NULL REFERENCES families(id) ON DELETE CASCADE,
    scheduled_for   DATE NOT NULL,
    status          meeting_status DEFAULT 'scheduled',
    started_at      TIMESTAMPTZ,
    completed_at    TIMESTAMPTZ,
    wins_notes      TEXT,
    money_notes     TEXT,
    school_notes    TEXT,
    sports_notes    TEXT,
    schedule_notes  TEXT,
    chores_notes    TEXT,
    issues_notes    TEXT,
    goals_notes     TEXT,
    decisions_made  TEXT,
    action_items    TEXT,
    meeting_summary TEXT,
    created_by      UUID REFERENCES family_members(id),
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- 18. ACHIEVEMENTS & MILESTONES
-- ============================================
CREATE TABLE achievements (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    family_id       UUID NOT NULL REFERENCES families(id) ON DELETE CASCADE,
    member_id       UUID NOT NULL REFERENCES family_members(id) ON DELETE CASCADE,
    title           TEXT NOT NULL,
    description     TEXT,
    category        TEXT NOT NULL, -- goal, grade, savings, sport, chore, kindness, consistency, independence
    icon            TEXT DEFAULT 'trophy',
    earned_at       TIMESTAMPTZ DEFAULT NOW(),
    recognized_by   UUID REFERENCES family_members(id)
);

-- ============================================
-- 19. NOTES (family communication)
-- ============================================
CREATE TABLE notes (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    family_id       UUID NOT NULL REFERENCES families(id) ON DELETE CASCADE,
    author_id       UUID NOT NULL REFERENCES family_members(id),
    title           TEXT,
    content         TEXT NOT NULL,
    is_pinned       BOOLEAN DEFAULT FALSE,
    tag             TEXT, -- 'urgent', 'reminder', 'praise', 'idea'
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- INDEXES (performance)
-- ============================================
CREATE INDEX idx_family_members_family ON family_members(family_id);
CREATE INDEX idx_family_members_user ON family_members(user_id);
CREATE INDEX idx_transactions_family ON transactions(family_id);
CREATE INDEX idx_transactions_member ON transactions(member_id);
CREATE INDEX idx_transactions_created ON transactions(created_at);
CREATE INDEX idx_savings_goals_member ON savings_goals(member_id);
CREATE INDEX idx_chores_family ON chores(family_id);
CREATE INDEX idx_chores_assigned ON chores(assigned_to);
CREATE INDEX idx_goals_member ON goals(member_id);
CREATE INDEX idx_classes_member ON classes(member_id);
CREATE INDEX idx_assignments_member ON assignments(member_id);
CREATE INDEX idx_assignments_due ON assignments(due_date);
CREATE INDEX idx_sports_member ON sports(member_id);
CREATE INDEX idx_sports_events_date ON sports_events(event_date);
CREATE INDEX idx_college_member ON college_schools(member_id);
CREATE INDEX idx_events_family ON calendar_events(family_id);
CREATE INDEX idx_events_start ON calendar_events(start_time);
CREATE INDEX idx_requests_family ON requests(family_id);
CREATE INDEX idx_meetings_family ON family_meetings(family_id);
CREATE INDEX idx_achievements_member ON achievements(member_id);

-- ============================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================

-- Enable RLS on all tables
ALTER TABLE families ENABLE ROW LEVEL SECURITY;
ALTER TABLE family_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE allowance_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE savings_goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE chores ENABLE ROW LEVEL SECURITY;
ALTER TABLE chore_completions ENABLE ROW LEVEL SECURITY;
ALTER TABLE goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE goal_milestones ENABLE ROW LEVEL SECURITY;
ALTER TABLE classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE sports ENABLE ROW LEVEL SECURITY;
ALTER TABLE sports_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE college_schools ENABLE ROW LEVEL SECURITY;
ALTER TABLE calendar_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE family_meetings ENABLE ROW LEVEL SECURITY;
ALTER TABLE achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE notes ENABLE ROW LEVEL SECURITY;

-- Helper function: get current user's family IDs
CREATE OR REPLACE FUNCTION get_user_family_ids()
RETURNS SETOF UUID AS $$
BEGIN
    RETURN QUERY SELECT family_id FROM family_members WHERE user_id = auth.uid();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Families: members can view their own family
CREATE POLICY "Members can view their family" ON families
    FOR SELECT USING (id IN (SELECT get_user_family_ids()));

CREATE POLICY "Parents can update their family" ON families
    FOR UPDATE USING (id IN (SELECT get_user_family_ids()) AND EXISTS (
        SELECT 1 FROM family_members WHERE user_id = auth.uid() AND role = 'parent' AND family_id = families.id
    ));

-- Family Members: view members of your family
CREATE POLICY "View family members" ON family_members
    FOR SELECT USING (family_id IN (SELECT get_user_family_ids()));

CREATE POLICY "Parents can manage members" ON family_members
    FOR ALL USING (family_id IN (SELECT get_user_family_ids()) AND EXISTS (
        SELECT 1 FROM family_members m WHERE m.user_id = auth.uid() AND m.role = 'parent' AND m.family_id = family_members.family_id
    ));

-- Allow users to view/update their own member record
CREATE POLICY "Users can view own member" ON family_members
    FOR SELECT USING (user_id = auth.uid());

-- Transactions: view transactions in your family
CREATE POLICY "View family transactions" ON transactions
    FOR SELECT USING (family_id IN (SELECT get_user_family_ids()));

CREATE POLICY "Parents can create transactions" ON transactions
    FOR INSERT WITH CHECK (family_id IN (SELECT get_user_family_ids()) AND EXISTS (
        SELECT 1 FROM family_members WHERE user_id = auth.uid() AND role = 'parent' AND family_id = transactions.family_id
    ));

-- Teens can create their own transactions (spending requests)
CREATE POLICY "Teens can create own transactions" ON transactions
    FOR INSERT WITH CHECK (member_id IN (
        SELECT id FROM family_members WHERE user_id = auth.uid()
    ));

-- Similar patterns for all other tables...
CREATE POLICY "View family chores" ON chores FOR SELECT USING (family_id IN (SELECT get_user_family_ids()));
CREATE POLICY "Parents manage chores" ON chores FOR ALL USING (family_id IN (SELECT get_user_family_ids()) AND EXISTS (SELECT 1 FROM family_members WHERE user_id = auth.uid() AND role = 'parent' AND family_id = chores.family_id));

CREATE POLICY "View family goals" ON goals FOR SELECT USING (family_id IN (SELECT get_user_family_ids()));
CREATE POLICY "Manage own goals" ON goals FOR ALL USING (member_id IN (SELECT id FROM family_members WHERE user_id = auth.uid()));

CREATE POLICY "View family classes" ON classes FOR SELECT USING (family_id IN (SELECT get_user_family_ids()));
CREATE POLICY "View family assignments" ON assignments FOR SELECT USING (family_id IN (SELECT get_user_family_ids()));

CREATE POLICY "View family sports" ON sports FOR SELECT USING (family_id IN (SELECT get_user_family_ids()));
CREATE POLICY "View family college" ON college_schools FOR SELECT USING (family_id IN (SELECT get_user_family_ids()));
CREATE POLICY "Manage own college" ON college_schools FOR ALL USING (member_id IN (SELECT id FROM family_members WHERE user_id = auth.uid()));

CREATE POLICY "View family events" ON calendar_events FOR SELECT USING (family_id IN (SELECT get_user_family_ids()));
CREATE POLICY "Family can create events" ON calendar_events FOR INSERT WITH CHECK (family_id IN (SELECT get_user_family_ids()));

CREATE POLICY "View family requests" ON requests FOR SELECT USING (family_id IN (SELECT get_user_family_ids()));
CREATE POLICY "Create own requests" ON requests FOR INSERT WITH CHECK (requester_id IN (SELECT id FROM family_members WHERE user_id = auth.uid()));
CREATE POLICY "Parents can review requests" ON requests FOR UPDATE USING (family_id IN (SELECT get_user_family_ids()) AND EXISTS (SELECT 1 FROM family_members WHERE user_id = auth.uid() AND role = 'parent' AND family_id = requests.family_id));

CREATE POLICY "View family meetings" ON family_meetings FOR SELECT USING (family_id IN (SELECT get_user_family_ids()));
CREATE POLICY "Parents manage meetings" ON family_meetings FOR ALL USING (family_id IN (SELECT get_user_family_ids()) AND EXISTS (SELECT 1 FROM family_members WHERE user_id = auth.uid() AND role = 'parent' AND family_id = family_meetings.family_id));

CREATE POLICY "View family achievements" ON achievements FOR SELECT USING (family_id IN (SELECT get_user_family_ids()));
CREATE POLICY "View family notes" ON notes FOR SELECT USING (family_id IN (SELECT get_user_family_ids()));
CREATE POLICY "Create family notes" ON notes FOR INSERT WITH CHECK (family_id IN (SELECT get_user_family_ids()));

-- ============================================
-- REALTIME (enable for live updates)
-- ============================================
-- Enable realtime on key tables
ALTER PUBLICATION supabase_realtime ADD TABLE transactions;
ALTER PUBLICATION supabase_realtime ADD TABLE chores;
ALTER PUBLICATION supabase_realtime ADD TABLE requests;
ALTER PUBLICATION supabase_realtime ADD TABLE calendar_events;
ALTER PUBLICATION supabase_realtime ADD TABLE family_meetings;
ALTER PUBLICATION supabase_realtime ADD TABLE goals;
ALTER PUBLICATION supabase_realtime ADD TABLE notes;

-- ============================================
-- SEED DATA (for the Hartley family)
-- ============================================
INSERT INTO families (name, invite_code, timezone, currency, weekly_meeting_day)
VALUES ('The Hartleys', 'HARTLEY2024', 'America/New_York', 'USD', 0);

-- Note: family_members seed data would be created after Supabase Auth users exist
-- The app should auto-provision a family and member records on first OAuth login

-- ============================================
-- TRIGGERS (auto-update updated_at)
-- ============================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_families_updated_at BEFORE UPDATE ON families FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_family_members_updated_at BEFORE UPDATE ON family_members FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_allowance_rules_updated_at BEFORE UPDATE ON allowance_rules FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_transactions_updated_at BEFORE UPDATE ON transactions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_savings_goals_updated_at BEFORE UPDATE ON savings_goals FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_chores_updated_at BEFORE UPDATE ON chores FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_goals_updated_at BEFORE UPDATE ON goals FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_classes_updated_at BEFORE UPDATE ON classes FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_assignments_updated_at BEFORE UPDATE ON assignments FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_sports_updated_at BEFORE UPDATE ON sports FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_sports_events_updated_at BEFORE UPDATE ON sports_events FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_college_schools_updated_at BEFORE UPDATE ON college_schools FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_calendar_events_updated_at BEFORE UPDATE ON calendar_events FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_requests_updated_at BEFORE UPDATE ON requests FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_family_meetings_updated_at BEFORE UPDATE ON family_meetings FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_notes_updated_at BEFORE UPDATE ON notes FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
