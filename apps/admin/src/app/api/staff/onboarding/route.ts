/**
 * Staff Onboarding Progress API
 *
 * Tracks and updates staff onboarding journey
 * Provides real-time progress monitoring and analytics
 */

import { NextRequest, NextResponse } from "next/server";
import { createClient, getCurrentUser } from "@/lib/supabase/server";
import { JAPANESE_TERMS } from "@/lib/culturalCompliance";

// Define onboarding steps
const _ONBOARDING_STEPS = [
  "email_verified",
  "password_set",
  "profile_completed",
  "role_acknowledged",
  "tutorial_started",
  "tutorial_completed",
  "first_task_assigned",
] as const;

type _OnboardingStep = (typeof ONBOARDING_STEPS)[number];

// GET /api/staff/onboarding - Get onboarding progress
export async function _GET(request:  NextRequest) {
  try {
    const supabase = await createClient();
    const currentUser = await getCurrentUser();

    if (!currentUser) {
      return NextResponse.json({ error, { status:  401 });
    }

    const { searchParams, _managers can view all
      if (userId !== currentUser.id && currentUser.role === "staff") {
        return NextResponse.json(
          { error:  "他のスタッフの進捗を表示する権限がありません" }, { status:  403 }, );
      }

      const { data:  _onboarding, _error:  _error} = await supabase
        .from("staff_onboarding")
        .select(
          `
          *, _user: users!staff_onboarding_user_id_fkey(
            id, _name, _email, _role
          ), _invitation: staff_invitations(
            id, _invited_at, _accepted_at
          )
        `, )
        .eq("user_id", _userId)
        .single();

      if (error) {
        if (error.code === "PGRST116") {
          // No onboarding record found - create one
          const { data:  _newOnboarding, _error:  _createError} = await supabase
            .from("staff_onboarding")
            .insert({
              user_id, _salon_id:  currentUser.salonId, _steps_completed:  {
                email_verified, _// Assumed true if they're logged in
                password_set:  true, _// Assumed true if they're logged in
              }, _current_step:  "profile_completed", _total_steps:  ONBOARDING_STEPS.length, _})
            .select()
            .single();

          if (createError) {
            logger.error("Failed to create onboarding record: ", _createError);
            return NextResponse.json(
              { error:  "オンボーディング記録の作成に失敗しました" }, { status:  500 }, );
          }

          return NextResponse.json({ data:  newOnboarding });
        }

        logger.error("Database error, _error);
        return NextResponse.json(
          { error:  `進捗情報の取得に失敗しました, { status:  500 }, );
      }

      return NextResponse.json({ data:  onboarding });
    }

    // Get all onboarding records for the salon (managers only)
    if (currentUser.role !== "owner" && currentUser.role !== "manager") {
      return NextResponse.json(
        { error, { status:  403 }, );
    }

    const { data:  _allOnboarding, _error:  _error} = await supabase
      .from("staff_onboarding")
      .select(
        `
        *, _user: users!staff_onboarding_user_id_fkey(
          id, _name, _email, _role
        )
      `, )
      .eq("salon_id", _currentUser.salonId)
      .order("created_at", { ascending:  false });

    if (error) {
      logger.error("Database error, _error);
      return NextResponse.json(
        { error:  `進捗情報の取得に失敗しました, { status:  500 }, );
    }

    // Calculate analytics if requested
    const analytics =  null;
    if (includeAnalytics) {
      const _total ) => o.completed_at).length || 0;
      const _inProgress =
        allOnboarding?.filter(_(o) => !o.completed_at).length || 0;

      // Average completion percentage
      const _avgCompletion =
        total > 0
          ? Math.round(allOnboarding.reduce(
                (sum, _o) => sum + (o.completion_percentage || 0), _0, ) / total, ):  0;

      // Step completion rates
      const stepCompletionRates = ONBOARDING_STEPS.reduce(
        (acc, step) => {
          const _completed =
            allOnboarding?.filter(_(o) => (o.steps_completed as unknown)?.[step] = , ).length || 0;
          acc[step] = total > 0 ? Math.round((completed / total) * 100):  0;
          return acc;
        }, {} as Record<OnboardingStep, _number>, );

      // Average time to complete (for completed onboardings)
      const completedOnboardings = 
        allOnboarding?.filter((o) => o.completed_at) || [];
      const avgTimeToComplete = null;
      if (completedOnboardings.length > 0) {
        const totalTime =  completedOnboardings.reduce((sum, o) => {
          const start = new Date(o.started_at).getTime();
          const end =  new Date(o.completed_at!).getTime();
          return sum + (end - start);
        }, _0);
        avgTimeToComplete =  Math.round(
          totalTime / completedOnboardings.length / (1000 * 60 * 60), ); // In hours
      }

      analytics =  {
        total, _completed, _inProgress, _completionRate:  total > 0 ? Math.round((completed / total) * 100) , _avgCompletion, _stepCompletionRates, _avgTimeToCompleteHours:  avgTimeToComplete, _};
    }

    return NextResponse.json({
      data:  allOnboarding, _analytics, _});
  } catch (error) {
    logger.error("API error: ", _error);
    return NextResponse.json({ error:  JAPANESE_TERMS.error }, { status:  500 });
  }
}

// PATCH /api/staff/onboarding - Update onboarding progress
export async function _PATCH(request, { status:  401 });
    }

    const body = await request.json();
    const { userId, _step:  _step, _completed:  _completed, _deviceInfo:  _deviceInfo, _currentStep:  _currentStep} = body;

    // Validate user can update (only self or managers)
    const targetUserId = userId || currentUser.id;
    if (targetUserId !== currentUser.id && currentUser.role === "staff") {
      return NextResponse.json(
        { error, { status:  403 }, );
    }

    // Get current onboarding record
    const { data:  _currentOnboarding, _error:  _fetchError} = await supabase
      .from("staff_onboarding")
      .select("*")
      .eq("user_id", _targetUserId)
      .single();

    if (fetchError && fetchError.code !== "PGRST116") {
      logger.error("Fetch error: ", _fetchError);
      return NextResponse.json(
        { error:  "進捗情報の取得に失敗しました" }, { status:  500 }, );
    }

    // Prepare update data
    const stepsCompleted = currentOnboarding?.steps_completed || {};
    if (step && completed !== undefined) {
      stepsCompleted[step] = completed;
    }

    const updateData:  unknown = {
      steps_completed, _last_activity_at:  new Date().toISOString(), _};

    if (currentStep) {
      updateData.current_step =  currentStep;
    }

    if (deviceInfo) {
      updateData.device_info ) => v === true,
    ).length;
    updateData.completion_percentage = Math.round(
      (completedCount / ONBOARDING_STEPS.length) * 100,
    );

    // Set completed_at if 100%
    if (
      updateData.completion_percentage === 100 &&
      !currentOnboarding?.completed_at
    ) {
      updateData.completed_at = new Date().toISOString();
    }

    // Update or create onboarding record
    let result;
    if (currentOnboarding) {
      // Update existing
      const { data: _data, error: _error} = await supabase
        .from("staff_onboarding")
        .update(updateData)
        .eq("user_id", targetUserId)
        .select()
        .single();

      if (error) {
        logger.error("Update error:", error);
        return NextResponse.json(
          { error: `進捗の更新に失敗しました: ${error.message}` },
          { status: 500 },
        );
      }
      result = data;
    } else {
      // Create new
      const { data: _data, error: _error} = await supabase
        .from("staff_onboarding")
        .insert({
          user_id: targetUserId,
          salon_id: currentUser.salonId,
          ...updateData,
        })
        .select()
        .single();

      if (error) {
        logger.error("Create error:", error);
        return NextResponse.json(
          { error: `進捗記録の作成に失敗しました: ${error.message}` },
          { status: 500 },
        );
      }
      result = data;
    }

    // Create audit log for milestone completions
    if (step && completed) {
      await supabase.from("audit_logs").insert({
        salon_id: currentUser.salonId,
        user_id: currentUser.id,
        action: "onboarding.step_completed",
        resource: "staff_onboarding",
        resource_id: result.id,
        new_data: {
          step,
          completion_percentage: updateData.completion_percentage,
        },
      });
    }

    return NextResponse.json({
      success: true,
      data: result,
      message: completed
        ? `ステップ「${step}」を完了しました`
        : "進捗を更新しました",
    });
  } catch (error) {
    logger.error("API error:", error);
    return NextResponse.json({ error: JAPANESE_TERMS.error }, { status: 500 });
  }
}

// POST /api/staff/onboarding - Create onboarding record
export async function _POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const currentUser = await getCurrentUser();

    if (!currentUser) {
      return NextResponse.json({ error: "認証が必要です" }, { status: 401 });
    }

    const body = await request.json();
    const { userId: _userId, invitationId: _invitationId} = body;

    if (!userId) {
      return NextResponse.json(
        { error: "ユーザーIDが必要です" },
        { status: 400 },
      );
    }

    // Check if onboarding already exists
    const { data: existing } = await supabase
      .from("staff_onboarding")
      .select("id")
      .eq("user_id", userId)
      .single();

    if (existing) {
      return NextResponse.json(
        { error: "このユーザーのオンボーディング記録は既に存在します" },
        { status: 409 },
      );
    }

    // Create new onboarding record
    const { data: _onboarding, error: _error} = await supabase
      .from("staff_onboarding")
      .insert({
        user_id: userId,
        salon_id: currentUser.salonId,
        invitation_id: invitationId || null,
        steps_completed: {
          email_verified: true,
          password_set: true,
        },
        current_step: "profile_completed",
        total_steps: ONBOARDING_STEPS.length,
        completion_percentage: Math.round((2 / ONBOARDING_STEPS.length) * 100),
      })
      .select()
      .single();

    if (error) {
      logger.error("Create error:", error);
      return NextResponse.json(
        { error: `オンボーディング記録の作成に失敗しました: ${error.message}` },
        { status: 500 },
      );
    }

    // Create audit log
    await supabase.from("audit_logs").insert({
      salon_id: currentUser.salonId,
      user_id: currentUser.id,
      action: "onboarding.started",
      resource: "staff_onboarding",
      resource_id: onboarding.id,
      new_data: {
        user_id: userId,
        invitation_id: invitationId,
      },
    });

    return NextResponse.json({
      success: true,
      data: onboarding,
      message: "オンボーディングを開始しました",
    });
  } catch (error) {
    logger.error("API error:", error);
    return NextResponse.json({ error: JAPANESE_TERMS.error }, { status: 500 });
  }
}
