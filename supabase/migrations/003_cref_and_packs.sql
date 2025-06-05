-- Add CREF field to profiles
ALTER TABLE public.profiles 
ADD COLUMN cref TEXT;

-- Add pack fields to payments and profiles
ALTER TABLE public.profiles
ADD COLUMN workout_credits INTEGER DEFAULT 0 CHECK (workout_credits >= 0),
ADD COLUMN free_workouts_used INTEGER DEFAULT 0 CHECK (free_workouts_used >= 0);

-- Add pack information to payments
ALTER TABLE public.payments
ADD COLUMN pack_type TEXT CHECK (pack_type IN ('single', 'pack30', 'pack100')),
ADD COLUMN workouts_quantity INTEGER DEFAULT 1 CHECK (workouts_quantity > 0);

-- Create workout_packs table to track pack purchases
CREATE TABLE IF NOT EXISTS public.workout_packs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  payment_id UUID REFERENCES public.payments(id) ON DELETE SET NULL,
  pack_type TEXT NOT NULL CHECK (pack_type IN ('single', 'pack30', 'pack100', 'free')),
  workouts_total INTEGER NOT NULL CHECK (workouts_total > 0),
  workouts_used INTEGER DEFAULT 0 CHECK (workouts_used >= 0),
  price_paid DECIMAL(10,2),
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'depleted', 'expired')),
  expires_at TIMESTAMP WITH TIME ZONE DEFAULT (NOW() + INTERVAL '1 year'),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- Create indexes
CREATE INDEX idx_workout_packs_user_id ON public.workout_packs(user_id);
CREATE INDEX idx_workout_packs_status ON public.workout_packs(status);
CREATE INDEX idx_profiles_cref ON public.profiles(cref);

-- Enable RLS
ALTER TABLE public.workout_packs ENABLE ROW LEVEL SECURITY;

-- RLS Policies for workout_packs
CREATE POLICY "Users can view own packs" ON public.workout_packs
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "System can create packs" ON public.workout_packs
  FOR INSERT WITH CHECK (true); -- Will be created by service role

CREATE POLICY "System can update packs" ON public.workout_packs
  FOR UPDATE USING (true); -- Will be updated by service role

-- Update trigger for workout_packs
CREATE TRIGGER set_workout_packs_updated_at
  BEFORE UPDATE ON public.workout_packs
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- Function to grant free workouts to new personal trainers
CREATE OR REPLACE FUNCTION public.grant_free_workouts()
RETURNS TRIGGER AS $$
BEGIN
  -- If new user is a personal trainer, grant 5 free workouts
  IF NEW.user_type = 'personal' AND OLD.user_type IS NULL THEN
    INSERT INTO public.workout_packs (
      user_id,
      pack_type,
      workouts_total,
      workouts_used,
      price_paid,
      status
    ) VALUES (
      NEW.id,
      'free',
      5,
      0,
      0,
      'active'
    );
    
    -- Update workout credits
    UPDATE public.profiles
    SET workout_credits = workout_credits + 5
    WHERE id = NEW.id;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to grant free workouts
CREATE TRIGGER grant_free_workouts_to_personal
  AFTER UPDATE ON public.profiles
  FOR EACH ROW
  WHEN (OLD.user_type IS NULL AND NEW.user_type = 'personal')
  EXECUTE FUNCTION public.grant_free_workouts();

-- Function to update workout credits after pack purchase
CREATE OR REPLACE FUNCTION public.update_workout_credits()
RETURNS TRIGGER AS $$
DECLARE
  v_workouts_quantity INTEGER;
BEGIN
  -- Only process completed payments with pack type
  IF NEW.status = 'completed' AND OLD.status != 'completed' AND NEW.pack_type IS NOT NULL THEN
    -- Get workouts quantity based on pack type
    CASE NEW.pack_type
      WHEN 'single' THEN v_workouts_quantity := 1;
      WHEN 'pack30' THEN v_workouts_quantity := 30;
      WHEN 'pack100' THEN v_workouts_quantity := 100;
      ELSE v_workouts_quantity := 1;
    END CASE;
    
    -- Create workout pack record
    INSERT INTO public.workout_packs (
      user_id,
      payment_id,
      pack_type,
      workouts_total,
      price_paid
    ) VALUES (
      NEW.user_id,
      NEW.id,
      NEW.pack_type,
      v_workouts_quantity,
      NEW.amount / 100 -- Convert from cents to reais
    );
    
    -- Update user's workout credits
    UPDATE public.profiles
    SET workout_credits = workout_credits + v_workouts_quantity
    WHERE id = NEW.user_id;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to update workout credits
CREATE TRIGGER update_credits_on_payment
  AFTER UPDATE ON public.payments
  FOR EACH ROW
  EXECUTE FUNCTION public.update_workout_credits();

-- Function to consume workout credit
CREATE OR REPLACE FUNCTION public.consume_workout_credit(p_user_id UUID)
RETURNS BOOLEAN AS $$
DECLARE
  v_credits INTEGER;
  v_user_type TEXT;
  v_free_used INTEGER;
  v_pack_id UUID;
BEGIN
  -- Get user info
  SELECT workout_credits, user_type, free_workouts_used
  INTO v_credits, v_user_type, v_free_used
  FROM public.profiles
  WHERE id = p_user_id;
  
  -- Check if user has credits
  IF v_credits <= 0 THEN
    RETURN FALSE;
  END IF;
  
  -- Find active pack to deduct from (prioritize free packs for personal trainers)
  SELECT id INTO v_pack_id
  FROM public.workout_packs
  WHERE user_id = p_user_id
    AND status = 'active'
    AND workouts_used < workouts_total
  ORDER BY 
    CASE WHEN pack_type = 'free' AND v_user_type = 'personal' THEN 0 ELSE 1 END,
    created_at ASC
  LIMIT 1;
  
  IF v_pack_id IS NOT NULL THEN
    -- Update pack usage
    UPDATE public.workout_packs
    SET workouts_used = workouts_used + 1,
        status = CASE 
          WHEN workouts_used + 1 >= workouts_total THEN 'depleted'
          ELSE status
        END
    WHERE id = v_pack_id;
    
    -- Update user credits
    UPDATE public.profiles
    SET workout_credits = workout_credits - 1,
        free_workouts_used = CASE
          WHEN EXISTS (SELECT 1 FROM public.workout_packs WHERE id = v_pack_id AND pack_type = 'free')
          THEN free_workouts_used + 1
          ELSE free_workouts_used
        END
    WHERE id = p_user_id;
    
    RETURN TRUE;
  END IF;
  
  RETURN FALSE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;