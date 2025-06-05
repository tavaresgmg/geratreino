import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET() {
  const supabase = await createClient();
  
  // Get current user
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }
  
  // Update user type to personal
  const { data, error } = await supabase
    .from("profiles")
    .update({ user_type: 'personal' })
    .eq("id", user.id)
    .select();
    
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
  
  return NextResponse.json({ 
    success: true, 
    message: "User type updated to personal",
    data 
  });
}