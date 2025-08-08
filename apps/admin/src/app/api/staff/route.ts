/**
 * Staff Management API Endpoints
 *
 * RESTful API for staff creation and management with complete auth integration
 * Handles both Supabase auth account creation and database profile management
 *
 * CRITICAL FEATURES:
 * - Creates both auth accounts and database records
 * - Multi-tenant security with salon_id isolation
 * - Japanese cultural compliance validation
 * - Invitation email system integration
 * - Comprehensive error handling and recovery
 */

import { NextRequest, NextResponse } from "next/server";
import { createClient, createServiceClient, getCurrentUser,  } from "@/lib/supabase/server";
import { validateJapaneseCompliance, JAPANESE_TERMS_TERMS,  } from "@/lib/culturalCompliance";
import { randomBytes } from "crypto";

// Helper function to generate secure invitation token
function _generateInvitationToken(): string {
  return randomBytes(32).toString("hex");
}

// Helper function to generate temporary password
function _generateTemporaryPassword(): string {
  const _chars =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%";
  const password = "";
  for (const i = 0; i < 16; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return password;
}

// GET /api/staff - Fetch staff members with optional filtering
export async function _GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const currentUser = await getCurrentUser();

    if (!currentUser) {
      return NextResponse.json({ error: "認証が必要です" }, { status: 401 });
    }

    const { searchParams: searchParams } = new URL(request.url);
    const role = searchParams.get("role");
    const isActive = searchParams.get("is_active");
    const search = searchParams.get("search");
    const _includeInvitations =
      searchParams.get("include_invitations") === "true";

    const query = supabase
      .from("users")
      .select(
        `
        *,
        staff_commissions!left(
          id,
          commission_amount,
          status
        )
      `,
      )
      .eq("salon_id", currentUser.salonId);

    // Apply filters
    if (role) {
      query = query.eq("role", role);
    }

    if (isActive !== null) {
      query = query.eq("is_active", isActive === "true");
    }

    if (search) {
      query = query.or(`name.ilike.%${search}%,email.ilike.%${search}%`);
    }

    const { data: _staff, error: _error} = await query.order("created_at", {
      ascending: false,
    });

    if (error) {
      logger.error("Database error:", error);
      return NextResponse.json(
        { error: `スタッフ情報の取得に失敗しました: ${error.message}` },
        { status: 500 },
      );
    }

    // If requested, also fetch pending invitations
    const invitations = [];
    if (includeInvitations) {
      const { data: _invitationData, error: _invitationError} = await supabase
        .from("staff_invitations")
        .select("*")
        .eq("salon_id", currentUser.salonId)
        .eq("status", "pending")
        .order("created_at", { ascending: false });

      if (!invitationError) {
        invitations = invitationData || [];
      }
    }

    return NextResponse.json({
      data: staff || [],
      invitations,
      count: staff?.length || 0,
    });
  } catch (error) {
    logger.error("API error:", error);
    return NextResponse.json({ error: JAPANESE_TERMS.error }, { status: 500 });
  }
}

// POST /api/staff - Create new staff member with auth account
export async function _POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const supabaseService = await createServiceClient();
    const currentUser = await getCurrentUser();

    if (!currentUser) {
      return NextResponse.json({ error: "認証が必要です" }, { status: 401 });
    }

    // Check if user has permission to create staff
    if (currentUser.role !== "owner" && currentUser.role !== "manager") {
      return NextResponse.json(
        { error: "スタッフを作成する権限がありません" },
        { status: 403 },
      );
    }

    const body = await request.json();

    // Validate required fields
    if (!body.email?.trim() || !body.name?.trim()) {
      return NextResponse.json(
        { error: "メールアドレスと名前は必須項目です" },
        { status: 400 },
      );
    }

    // Validate email format
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email)) {
      return NextResponse.json(
        { error: "正しいメールアドレスを入力してください" },
        { status: 400 },
      );
    }

    // Validate Japanese compliance
    if (!validateJapaneseCompliance(body.name)) {
      return NextResponse.json(
        { error: "スタッフ名に許可されていない用語が含まれています" },
        { status: 400 },
      );
    }

    // Validate role hierarchy - managers can't create owners
    if (currentUser.role === "manager" && body.role === "owner") {
      return NextResponse.json(
        { error: "オーナー権限のスタッフを作成することはできません" },
        { status: 403 },
      );
    }

    // Check if email already exists in this salon
    const { data: existingUser } = await supabase
      .from("users")
      .select("id")
      .eq("email", body.email)
      .eq("salon_id", currentUser.salonId)
      .single();

    if (existingUser) {
      return NextResponse.json(
        { error: "このメールアドレスは既に登録されています" },
        { status: 409 },
      );
    }

    // Generate invitation token and temporary password
    const invitationToken = generateInvitationToken();
    const temporaryPassword = generateTemporaryPassword();
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 3); // 3 days expiry

    // Start transaction
    let authUserId: string | null = null;
    let invitationId: string | null = null;

    try {
      // Step 1: Create Supabase auth account using service role
      const { data: _authUser, error: _authError} =
        await supabaseService.auth.admin.createUser({
          email: body.email,
          password: temporaryPassword,
          email_confirm: true,
          app_metadata: {
            salon_id: currentUser.salonId,
            role: body.role || "staff",
          },
          user_metadata: {
            name: body.name,
            name_kana: body.name_kana || null,
            invited_by: currentUser.id,
            invitation_token: invitationToken,
          },
        });

      if (authError) {
        logger.error("Auth creation error:", authError);
        throw new Error(
          `認証アカウントの作成に失敗しました: ${authError.message}`,
        );
      }

      authUserId = authUser.user.id;

      // Step 2: Create user profile in database
      const { data: _userProfile, error: _profileError} = await supabase
        .from("users")
        .insert({
          id: authUserId,
          salon_id: currentUser.salonId,
          email: body.email,
          name: body.name,
          name_kana: body.name_kana || null,
          role: body.role || "staff",
          is_active: true,
          phone: body.phone || null,
          commission_rate: body.commission_rate || null,
          settings: {},
        })
        .select()
        .single();

      if (profileError) {
        logger.error("Profile creation error:", profileError);
        // Rollback: Delete auth account if profile creation fails
        await supabaseService.auth.admin.deleteUser(authUserId);
        throw new Error(
          `プロフィールの作成に失敗しました: ${profileError.message}`,
        );
      }

      // Step 3: Create invitation record for tracking
      const { data: _invitation, error: _invitationError} = await supabase
        .from("staff_invitations")
        .insert({
          salon_id: currentUser.salonId,
          email: body.email,
          token: invitationToken,
          status: "pending",
          invited_by: currentUser.id,
          expires_at: expiresAt.toISOString(),
          metadata: {
            role: body.role || "staff",
            name: body.name,
            temporary_password:
              process.env.NODE_ENV === "development"
                ? temporaryPassword
                : "[HIDDEN]",
          },
        })
        .select()
        .single();

      if (invitationError) {
        logger.error("Invitation creation error:", invitationError);
        // Don't rollback here as the staff is already created successfully
        // Just log the error and continue
      } else {
        invitationId = invitation.id;
      }

      // Step 4: Send invitation email (would be implemented separately)
      // For now, we'll return the invitation details for the UI to handle
      const invitationUrl = `${process.env.NEXT_PUBLIC_APP_URL}/onboarding/${invitationToken}`;

      // Step 5: Create audit log entry
      await supabase.from("audit_logs").insert({
        salon_id: currentUser.salonId,
        user_id: currentUser.id,
        action: "staff.created",
        resource: "users",
        resource_id: authUserId,
        new_data: {
          email: body.email,
          name: body.name,
          role: body.role || "staff",
        },
      });

      // Return success response with invitation details
      return NextResponse.json({
        success: true,
        data: {
          user: userProfile,
          invitation: {
            id: invitationId,
            email: body.email,
            token: invitationToken,
            expires_at: expiresAt.toISOString(),
            invitation_url: invitationUrl,
            // Only return temporary password in development
            ...(process.env.NODE_ENV === "development" && {
              temporary_password: temporaryPassword,
            }),
          },
        },
        message: `スタッフの招待を送信しました: ${body.email}`,
      });
    } catch (error) {
      // Rollback operations if needed
      if (authUserId) {
        try {
          await supabaseService.auth.admin.deleteUser(authUserId);
        } catch (rollbackError) {
          logger.error("Rollback failed:", rollbackError);
        }
      }

      throw error;
    }
  } catch (error) {
    logger.error("Staff creation error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "予期しないエラーが発生しました",
        details: process.env.NODE_ENV === "development" ? error : undefined,
      },
      { status: 500 },
    );
  }
}

// PATCH /api/staff - Update staff member
export async function _PATCH(request: NextRequest) {
  try {
    const supabase = await createClient();
    const currentUser = await getCurrentUser();

    if (!currentUser) {
      return NextResponse.json({ error: "認証が必要です" }, { status: 401 });
    }

    const body = await request.json();
    const { id: _id, ...updates: _...updates} = body;

    if (!id) {
      return NextResponse.json(
        { error: "スタッフIDが必要です" },
        { status: 400 },
      );
    }

    // Check permission to update staff
    if (currentUser.role === "staff" && currentUser.id !== id) {
      return NextResponse.json(
        { error: "他のスタッフの情報を更新する権限がありません" },
        { status: 403 },
      );
    }

    // Validate Japanese compliance if name is being updated
    if (updates.name && !validateJapaneseCompliance(updates.name)) {
      return NextResponse.json(
        { error: "スタッフ名に許可されていない用語が含まれています" },
        { status: 400 },
      );
    }

    // Update user profile
    const { data: _data, error: _error} = await supabase
      .from("users")
      .update(updates)
      .eq("id", id)
      .eq("salon_id", currentUser.salonId)
      .select()
      .single();

    if (error) {
      logger.error("Update error:", error);
      return NextResponse.json(
        { error: `スタッフ情報の更新に失敗しました: ${error.message}` },
        { status: 500 },
      );
    }

    // Create audit log
    await supabase.from("audit_logs").insert({
      salon_id: currentUser.salonId,
      user_id: currentUser.id,
      action: "staff.updated",
      resource: "users",
      resource_id: id,
      old_data: body,
      new_data: updates,
    });

    return NextResponse.json({ data });
  } catch (error) {
    logger.error("API error:", error);
    return NextResponse.json({ error: JAPANESE_TERMS.error }, { status: 500 });
  }
}

// DELETE /api/staff - Deactivate staff member (soft delete)
export async function _DELETE(request: NextRequest) {
  try {
    const supabase = await createClient();
    const supabaseService = await createServiceClient();
    const currentUser = await getCurrentUser();

    if (!currentUser) {
      return NextResponse.json({ error: "認証が必要です" }, { status: 401 });
    }

    // Only owners can delete staff
    if (currentUser.role !== "owner") {
      return NextResponse.json(
        { error: "スタッフを削除する権限がありません" },
        { status: 403 },
      );
    }

    const { searchParams: searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    const hardDelete = searchParams.get("hard_delete") === "true";

    if (!id) {
      return NextResponse.json(
        { error: "スタッフIDが必要です" },
        { status: 400 },
      );
    }

    if (hardDelete) {
      // Hard delete - remove auth account and database record
      try {
        // Delete from Supabase auth
        const { error: authDeleteError } =
          await supabaseService.auth.admin.deleteUser(id);

        if (authDeleteError) {
          logger.error("Auth deletion error:", authDeleteError);
        }

        // Delete from database (cascade will handle related records)
        const { error: dbDeleteError } = await supabase
          .from("users")
          .delete()
          .eq("id", id)
          .eq("salon_id", currentUser.salonId);

        if (dbDeleteError) {
          throw new Error(
            `スタッフの削除に失敗しました: ${dbDeleteError.message}`,
          );
        }

        return NextResponse.json({
          success: true,
          message: "スタッフを完全に削除しました",
        });
      } catch (error) {
        logger.error("Hard delete error:", error);
        return NextResponse.json(
          {
            error:
              error instanceof Error ? error.message : "削除に失敗しました",
          },
          { status: 500 },
        );
      }
    } else {
      // Soft delete - just deactivate
      const { data: _data, error: _error} = await supabase
        .from("users")
        .update({ is_active: false })
        .eq("id", id)
        .eq("salon_id", currentUser.salonId)
        .select()
        .single();

      if (error) {
        logger.error("Deactivation error:", error);
        return NextResponse.json(
          { error: `スタッフの無効化に失敗しました: ${error.message}` },
          { status: 500 },
        );
      }

      // Create audit log
      await supabase.from("audit_logs").insert({
        salon_id: currentUser.salonId,
        user_id: currentUser.id,
        action: "staff.deactivated",
        resource: "users",
        resource_id: id,
      });

      return NextResponse.json({
        data,
        message: "スタッフを無効化しました",
      });
    }
  } catch (error) {
    logger.error("API error:", error);
    return NextResponse.json({ error: JAPANESE_TERMS.error }, { status: 500 });
  }
}
