-- Fix security issues: Add missing RLS policies and fix function search paths

-- Add missing RLS policies for accountant_companies
CREATE POLICY "Admins can manage accountant companies" ON public.accountant_companies
    FOR ALL USING (public.get_user_role(auth.uid()) IN ('super_admin', 'system_admin'));

CREATE POLICY "Accountants can view their companies" ON public.accountant_companies
    FOR SELECT USING (
        public.get_user_role(auth.uid()) = 'accountant' AND 
        accountant_id = (SELECT id FROM public.accountants WHERE user_id = auth.uid())
    );

-- Add missing RLS policies for plan_clients
CREATE POLICY "Admins can manage plan clients" ON public.plan_clients
    FOR ALL USING (public.get_user_role(auth.uid()) IN ('super_admin', 'system_admin'));

CREATE POLICY "Users can view their plan" ON public.plan_clients
    FOR SELECT USING (
        company_id = (SELECT company_id FROM public.profiles WHERE user_id = auth.uid())
    );

-- Add missing RLS policies for accountants
CREATE POLICY "Admins can manage accountants" ON public.accountants
    FOR ALL USING (public.get_user_role(auth.uid()) IN ('super_admin', 'system_admin'));

CREATE POLICY "Accountants can view their profile" ON public.accountants
    FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Accountants can update their profile" ON public.accountants
    FOR UPDATE USING (user_id = auth.uid());

-- Add missing RLS policies for access_logs
CREATE POLICY "Admins can view all access logs" ON public.access_logs
    FOR SELECT USING (public.get_user_role(auth.uid()) IN ('super_admin', 'system_admin'));

CREATE POLICY "Users can view their own access logs" ON public.access_logs
    FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "System can insert access logs" ON public.access_logs
    FOR INSERT WITH CHECK (true);

-- Fix function search paths
DROP FUNCTION IF EXISTS public.get_user_role(UUID);
CREATE OR REPLACE FUNCTION public.get_user_role(user_id UUID)
RETURNS user_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.profiles WHERE profiles.user_id = $1;
$$;

DROP FUNCTION IF EXISTS public.update_updated_at_column();
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER 
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$;