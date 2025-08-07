-- Create enum types for roles and statuses
CREATE TYPE public.user_role AS ENUM ('super_admin', 'system_admin', 'accountant', 'client');
CREATE TYPE public.user_status AS ENUM ('request', 'accept', 'approve', 'reject');
CREATE TYPE public.file_status AS ENUM ('pending', 'submitted', 'reviewed', 'approved', 'rejected');
CREATE TYPE public.permission_type AS ENUM ('view_files', 'send_documents', 'access_financial_dashboard', 'respond_to_ai');
CREATE TYPE public.client_role_type AS ENUM ('accounting_department', 'business_owner', 'accountants');

-- Create departments table
CREATE TABLE public.departments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL UNIQUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create plans table
CREATE TABLE public.plans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL DEFAULT 0,
    space_limit_mb INTEGER NOT NULL DEFAULT 1000,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create companies table
CREATE TABLE public.companies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    cnpj TEXT UNIQUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create accountants table
CREATE TABLE public.accountants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    status user_status DEFAULT 'request',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create user profiles table
CREATE TABLE public.profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
    full_name TEXT NOT NULL,
    corporate_email TEXT,
    role user_role NOT NULL DEFAULT 'client',
    client_role client_role_type,
    permissions permission_type[],
    company_id UUID REFERENCES public.companies(id),
    accountant_id UUID REFERENCES public.accountants(id),
    department_id UUID REFERENCES public.departments(id),
    phone_whatsapp TEXT,
    cdf TEXT,
    status user_status DEFAULT 'request',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create accountant_companies junction table
CREATE TABLE public.accountant_companies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    accountant_id UUID REFERENCES public.accountants(id) ON DELETE CASCADE,
    company_id UUID REFERENCES public.companies(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    UNIQUE(accountant_id, company_id)
);

-- Create plan_clients junction table  
CREATE TABLE public.plan_clients (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    plan_id UUID REFERENCES public.plans(id) ON DELETE CASCADE,
    company_id UUID REFERENCES public.companies(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    UNIQUE(plan_id, company_id)
);

-- Create file_types table
CREATE TABLE public.file_types (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL UNIQUE,
    extension TEXT NOT NULL,
    max_size_mb INTEGER DEFAULT 10,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create files table
CREATE TABLE public.files (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    filename TEXT NOT NULL,
    file_path TEXT NOT NULL,
    file_type TEXT NOT NULL,
    period TEXT,
    company_id UUID REFERENCES public.companies(id),
    uploaded_by UUID REFERENCES auth.users(id),
    accountant_id UUID REFERENCES public.accountants(id),
    amount DECIMAL(10,2),
    due_date DATE,
    status file_status DEFAULT 'pending',
    size_mb DECIMAL(10,3),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create texts table for admin text management
CREATE TABLE public.texts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    position TEXT NOT NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create access_logs table
CREATE TABLE public.access_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id),
    action TEXT NOT NULL,
    resource_type TEXT,
    resource_id UUID,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Insert default file types
INSERT INTO public.file_types (name, extension, max_size_mb) VALUES
('PDF Document', 'pdf', 10),
('JPEG Image', 'jpg', 10),
('PNG Image', 'png', 10),
('XML Document', 'xml', 10);

-- Insert default departments
INSERT INTO public.departments (name) VALUES
('Accounting'),
('Finance'),
('Tax'),
('Legal'),
('Operations');

-- Insert default plans
INSERT INTO public.plans (name, description, price, space_limit_mb) VALUES
('Basic', 'Basic plan with 1GB storage', 29.99, 1024),
('Professional', 'Professional plan with 5GB storage', 59.99, 5120),
('Enterprise', 'Enterprise plan with 20GB storage', 199.99, 20480);

-- Enable RLS on all tables
ALTER TABLE public.departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.accountants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.accountant_companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.plan_clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.file_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.files ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.texts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.access_logs ENABLE ROW LEVEL SECURITY;

-- Create helper function to check user role
CREATE OR REPLACE FUNCTION public.get_user_role(user_id UUID)
RETURNS user_role
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT role FROM public.profiles WHERE profiles.user_id = $1;
$$;

-- RLS Policies for profiles table
CREATE POLICY "Users can view their own profile" ON public.profiles
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own profile" ON public.profiles
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all profiles" ON public.profiles
    FOR SELECT USING (public.get_user_role(auth.uid()) IN ('super_admin', 'system_admin'));

CREATE POLICY "Admins can manage all profiles" ON public.profiles
    FOR ALL USING (public.get_user_role(auth.uid()) IN ('super_admin', 'system_admin'));

-- RLS Policies for companies
CREATE POLICY "Admins can manage companies" ON public.companies
    FOR ALL USING (public.get_user_role(auth.uid()) IN ('super_admin', 'system_admin'));

CREATE POLICY "Accountants can view linked companies" ON public.companies
    FOR SELECT USING (
        public.get_user_role(auth.uid()) = 'accountant' AND 
        id IN (
            SELECT company_id FROM public.accountant_companies 
            WHERE accountant_id = (SELECT id FROM public.accountants WHERE user_id = auth.uid())
        )
    );

CREATE POLICY "Clients can view their company" ON public.companies
    FOR SELECT USING (
        public.get_user_role(auth.uid()) = 'client' AND 
        id = (SELECT company_id FROM public.profiles WHERE user_id = auth.uid())
    );

-- RLS Policies for files
CREATE POLICY "Admins can manage all files" ON public.files
    FOR ALL USING (public.get_user_role(auth.uid()) IN ('super_admin', 'system_admin'));

CREATE POLICY "Clients can manage their files" ON public.files
    FOR ALL USING (
        public.get_user_role(auth.uid()) = 'client' AND 
        company_id = (SELECT company_id FROM public.profiles WHERE user_id = auth.uid())
    );

CREATE POLICY "Accountants can view client files" ON public.files
    FOR SELECT USING (
        public.get_user_role(auth.uid()) = 'accountant' AND 
        company_id IN (
            SELECT company_id FROM public.accountant_companies 
            WHERE accountant_id = (SELECT id FROM public.accountants WHERE user_id = auth.uid())
        )
    );

-- RLS Policies for other tables
CREATE POLICY "Admins can manage departments" ON public.departments
    FOR ALL USING (public.get_user_role(auth.uid()) IN ('super_admin', 'system_admin'));

CREATE POLICY "All users can view departments" ON public.departments
    FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Admins can manage plans" ON public.plans
    FOR ALL USING (public.get_user_role(auth.uid()) IN ('super_admin', 'system_admin'));

CREATE POLICY "All users can view plans" ON public.plans
    FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Admins can manage texts" ON public.texts
    FOR ALL USING (public.get_user_role(auth.uid()) IN ('super_admin', 'system_admin'));

CREATE POLICY "All users can view file types" ON public.file_types
    FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Admins can manage file types" ON public.file_types
    FOR ALL USING (public.get_user_role(auth.uid()) IN ('super_admin', 'system_admin'));

-- Create trigger function for updated_at
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for updated_at
CREATE TRIGGER update_departments_updated_at BEFORE UPDATE ON public.departments FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_plans_updated_at BEFORE UPDATE ON public.plans FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_companies_updated_at BEFORE UPDATE ON public.companies FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_accountants_updated_at BEFORE UPDATE ON public.accountants FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_files_updated_at BEFORE UPDATE ON public.files FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_texts_updated_at BEFORE UPDATE ON public.texts FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Create function to handle new user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
    INSERT INTO public.profiles (user_id, full_name, corporate_email, role)
    VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data ->> 'full_name', ''),
        NEW.email,
        COALESCE((NEW.raw_user_meta_data ->> 'role')::user_role, 'client')
    );
    RETURN NEW;
END;
$$;

-- Create trigger for new user signup
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();