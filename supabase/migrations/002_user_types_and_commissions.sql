-- Add user type to profiles
ALTER TABLE public.profiles 
ADD COLUMN user_type TEXT DEFAULT 'client' CHECK (user_type IN ('personal', 'client')),
ADD COLUMN personal_id UUID REFERENCES public.profiles(id),
ADD COLUMN commission_rate DECIMAL(3,2) DEFAULT 0.30 CHECK (commission_rate >= 0 AND commission_rate <= 1),
ADD COLUMN professional_info JSONB;

-- Create invitations table
CREATE TABLE IF NOT EXISTS public.invitations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  personal_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  client_email TEXT NOT NULL,
  client_name TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'expired', 'cancelled')),
  token TEXT UNIQUE DEFAULT gen_random_uuid()::text,
  expires_at TIMESTAMP WITH TIME ZONE DEFAULT (NOW() + INTERVAL '7 days'),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
  accepted_at TIMESTAMP WITH TIME ZONE
);

-- Create commissions table
CREATE TABLE IF NOT EXISTS public.commissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  personal_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  payment_id UUID NOT NULL REFERENCES public.payments(id) ON DELETE CASCADE,
  workout_id UUID NOT NULL REFERENCES public.workouts(id) ON DELETE CASCADE,
  amount DECIMAL(10,2) NOT NULL CHECK (amount > 0),
  rate DECIMAL(3,2) NOT NULL CHECK (rate >= 0 AND rate <= 1),
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'paid', 'cancelled')),
  paid_at TIMESTAMP WITH TIME ZONE,
  payout_id TEXT, -- Stripe payout ID
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- Create indexes
CREATE INDEX idx_profiles_user_type ON public.profiles(user_type);
CREATE INDEX idx_profiles_personal_id ON public.profiles(personal_id);
CREATE INDEX idx_invitations_personal_id ON public.invitations(personal_id);
CREATE INDEX idx_invitations_status ON public.invitations(status);
CREATE INDEX idx_invitations_token ON public.invitations(token);
CREATE INDEX idx_commissions_personal_id ON public.commissions(personal_id);
CREATE INDEX idx_commissions_status ON public.commissions(status);

-- Enable RLS
ALTER TABLE public.invitations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.commissions ENABLE ROW LEVEL SECURITY;

-- RLS Policies for invitations
CREATE POLICY "Personals can view own invitations" ON public.invitations
  FOR SELECT USING (auth.uid() = personal_id);

CREATE POLICY "Personals can create invitations" ON public.invitations
  FOR INSERT WITH CHECK (auth.uid() = personal_id);

CREATE POLICY "Personals can update own invitations" ON public.invitations
  FOR UPDATE USING (auth.uid() = personal_id);

-- RLS Policies for commissions
CREATE POLICY "Personals can view own commissions" ON public.commissions
  FOR SELECT USING (auth.uid() = personal_id);

CREATE POLICY "System can create commissions" ON public.commissions
  FOR INSERT WITH CHECK (true); -- Will be created by service role

-- Update trigger for commissions
CREATE TRIGGER set_commissions_updated_at
  BEFORE UPDATE ON public.commissions
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- Function to calculate commission on payment completion
CREATE OR REPLACE FUNCTION public.calculate_commission()
RETURNS TRIGGER AS $$
DECLARE
  v_personal_id UUID;
  v_commission_rate DECIMAL(3,2);
  v_workout_id UUID;
BEGIN
  -- Only process completed payments
  IF NEW.status = 'completed' AND OLD.status != 'completed' THEN
    -- Get the workout and check if user has a personal trainer
    SELECT w.id, p.personal_id, COALESCE(pp.commission_rate, 0.30)
    INTO v_workout_id, v_personal_id, v_commission_rate
    FROM public.workouts w
    JOIN public.profiles p ON w.user_id = p.id
    LEFT JOIN public.profiles pp ON p.personal_id = pp.id
    WHERE w.id = NEW.workout_id;

    -- If user has a personal trainer, create commission
    IF v_personal_id IS NOT NULL THEN
      INSERT INTO public.commissions (
        personal_id,
        payment_id,
        workout_id,
        amount,
        rate,
        status
      ) VALUES (
        v_personal_id,
        NEW.id,
        v_workout_id,
        NEW.amount * v_commission_rate / 100, -- amount is in cents
        v_commission_rate,
        'pending'
      );
    END IF;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to calculate commission on payment completion
CREATE TRIGGER calculate_commission_on_payment
  AFTER UPDATE ON public.payments
  FOR EACH ROW
  EXECUTE FUNCTION public.calculate_commission();

-- Add constraint to ensure personal_id is only set for clients
ALTER TABLE public.profiles
  ADD CONSTRAINT personal_id_only_for_clients 
  CHECK (
    (user_type = 'client' AND personal_id IS NOT NULL) OR 
    (user_type = 'personal' AND personal_id IS NULL) OR
    (user_type = 'client' AND personal_id IS NULL)
  );