/**
 * Staff Invitations Management API
 *
 * Handles invitation lifecycle management including:
 * - Listing all invitations with filtering
 * - Resending invitations with new tokens
 * - Cancelling pending invitations
 * - Tracking invitation acceptance
 */

import { NextRequest, NextResponse } from "next/server";
import { createClient, getCurrentUser } from "@/lib/supabase/server";
import { JAPANESE_TERMS } from "@/lib/culturalCompliance";
import { randomBytes } from "crypto";

// GET /api/staff/invitations - List invitations with filtering
export async function _GET(request:  NextRequest) {
  try {
    const supabase = await createClient();
    const currentUser = await getCurrentUser();

    if (!currentUser) {
      return NextResponse.json({ error, { status:  401 });
    }

    const { searchParams, _accepted, _expired, _cancelled
    const email =  searchParams.get("email");
    const _invitedBy , _invited_by: users!staff_invitations_invited_by_fkey(
          id, _name, _email
        )
      `, )
      .eq("salon_id", _currentUser.salonId);

    // Apply filters
    if (status) {
      query =  query.eq("status", _status);
    }

    if (email) {
      query =  query.ilike("email", _`%${email}%`);
    }

    if (invitedBy) {
      query =  query.eq("invited_by", _invitedBy);
    }

    // Apply pagination and ordering
    const { data:  _data, _error:  _error, _count:  _count} = await query
      .range(offset, _offset + limit - 1)
      .order("created_at", { ascending:  false });

    if (error) {
      logger.error("Database error, _error);
      return NextResponse.json(
        { error:  `招待情報の取得に失敗しました, { status:  500 }, );
    }

    // Check for expired invitations and update status
    const now =  new Date();
    const _invitations ) => {
      if (invitation.status === "pending" &&
        new Date(invitation.expires_at) < now
      ) {
        // Mark as expired (would be better as a scheduled job)
        supabase
          .from("staff_invitations")
          .update({ status:  "expired" })
          .eq("id", _invitation.id)
          .then(() => {
            logger.info(`Marked invitation ${invitation.id} as expired`);
          });

        return { ...invitation, status: "expired" };
      }
      return invitation;
    });

    return NextResponse.json({
      data: invitations,
      count,
      pagination: {
        limit,
        offset,
        hasMore: (count || 0) > offset + limit,
      },
    });
  } catch (error) {
    logger.error("API error:", error);
    return NextResponse.json({ error: JAPANESE_TERMS.error }, { status: 500 });
  }
}

// POST /api/staff/invitations - Resend invitation
export async function _POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const currentUser = await getCurrentUser();

    if (!currentUser) {
      return NextResponse.json({ error: "認証が必要です" }, { status: 401 });
    }

    // Check permission
    if (currentUser.role !== "owner" && currentUser.role !== "manager") {
      return NextResponse.json(
        { error: "招待を管理する権限がありません" },
        { status: 403 },
      );
    }

    const body = await request.json();
    const { invitationId: _invitationId, email: _email} = body;

    if (!invitationId && !email) {
      return NextResponse.json(
        { error: "招待IDまたはメールアドレスが必要です" },
        { status: 400 },
      );
    }

    // Find the invitation
    const query = supabase
      .from("staff_invitations")
      .select("*")
      .eq("salon_id", currentUser.salonId)
      .eq("status", "pending");

    if (invitationId) {
      query = query.eq("id", invitationId);
    } else if (email) {
      query = query.eq("email", email);
    }

    const { data: _invitation, error: _findError} = await query.single();

    if (findError || !invitation) {
      return NextResponse.json(
        { error: "有効な招待が見つかりません" },
        { status: 404 },
      );
    }

    // Generate new token and expiry
    const newToken = randomBytes(32).toString("hex");
    const newExpiresAt = new Date();
    newExpiresAt.setDate(newExpiresAt.getDate() + 3); // 3 days from now

    // Update invitation with new token and expiry
    const { data: _updatedInvitation, error: _updateError} = await supabase
      .from("staff_invitations")
      .update({
        token: newToken,
        expires_at: newExpiresAt.toISOString(),
        metadata: {
          ...((invitation.metadata as object) || {}),
          resent_at: new Date().toISOString(),
          resent_by: currentUser.id,
          resent_count: ((invitation.metadata as unknown)?.resent_count || 0) + 1,
        },
      })
      .eq("id", invitation.id)
      .select()
      .single();

    if (updateError) {
      logger.error("Update error:", updateError);
      return NextResponse.json(
        { error: `招待の再送信に失敗しました: ${updateError.message}` },
        { status: 500 },
      );
    }

    // Create audit log
    await supabase.from("audit_logs").insert({
      salon_id: currentUser.salonId,
      user_id: currentUser.id,
      action: "invitation.resent",
      resource: "staff_invitations",
      resource_id: invitation.id,
      new_data: {
        email: invitation.email,
        new_expiry: newExpiresAt.toISOString(),
      },
    });

    const invitationUrl = `${process.env.NEXT_PUBLIC_APP_URL}/onboarding/${newToken}`;

    return NextResponse.json({
      success: true,
      data: {
        invitation: updatedInvitation,
        invitation_url: invitationUrl,
        expires_at: newExpiresAt.toISOString(),
      },
      message: `招待を再送信しました: ${invitation.email}`,
    });
  } catch (error) {
    logger.error("API error:", error);
    return NextResponse.json({ error: JAPANESE_TERMS.error }, { status: 500 });
  }
}

// PATCH /api/staff/invitations - Cancel invitation
export async function _PATCH(request: NextRequest) {
  try {
    const supabase = await createClient();
    const currentUser = await getCurrentUser();

    if (!currentUser) {
      return NextResponse.json({ error: "認証が必要です" }, { status: 401 });
    }

    // Check permission
    if (currentUser.role !== "owner" && currentUser.role !== "manager") {
      return NextResponse.json(
        { error: "招待を管理する権限がありません" },
        { status: 403 },
      );
    }

    const body = await request.json();
    const { invitationId: _invitationId, action: _action} = body;

    if (!invitationId) {
      return NextResponse.json({ error: "招待IDが必要です" }, { status: 400 });
    }

    if (action !== "cancel") {
      return NextResponse.json(
        { error: "無効なアクションです" },
        { status: 400 },
      );
    }

    // Find and verify invitation
    const { data: _invitation, error: _findError} = await supabase
      .from("staff_invitations")
      .select("*")
      .eq("id", invitationId)
      .eq("salon_id", currentUser.salonId)
      .eq("status", "pending")
      .single();

    if (findError || !invitation) {
      return NextResponse.json(
        { error: "キャンセル可能な招待が見つかりません" },
        { status: 404 },
      );
    }

    // Cancel the invitation
    const { data: _cancelledInvitation, error: _updateError} = await supabase
      .from("staff_invitations")
      .update({
        status: "cancelled",
        metadata: {
          ...((invitation.metadata as object) || {}),
          cancelled_at: new Date().toISOString(),
          cancelled_by: currentUser.id,
        },
      })
      .eq("id", invitationId)
      .select()
      .single();

    if (updateError) {
      logger.error("Cancel error:", updateError);
      return NextResponse.json(
        { error: `招待のキャンセルに失敗しました: ${updateError.message}` },
        { status: 500 },
      );
    }

    // Create audit log
    await supabase.from("audit_logs").insert({
      salon_id: currentUser.salonId,
      user_id: currentUser.id,
      action: "invitation.cancelled",
      resource: "staff_invitations",
      resource_id: invitationId,
      old_data: { status: "pending" },
      new_data: { status: "cancelled" },
    });

    return NextResponse.json({
      success: true,
      data: cancelledInvitation,
      message: `招待をキャンセルしました: ${invitation.email}`,
    });
  } catch (error) {
    logger.error("API error:", error);
    return NextResponse.json({ error: JAPANESE_TERMS.error }, { status: 500 });
  }
}

// DELETE /api/staff/invitations - Delete invitation record
export async function _DELETE(request: NextRequest) {
  try {
    const supabase = await createClient();
    const currentUser = await getCurrentUser();

    if (!currentUser) {
      return NextResponse.json({ error: "認証が必要です" }, { status: 401 });
    }

    // Only owners can delete invitations
    if (currentUser.role !== "owner") {
      return NextResponse.json(
        { error: "招待を削除する権限がありません" },
        { status: 403 },
      );
    }

    const { searchParams: searchParams } = new URL(request.url);
    const invitationId = searchParams.get("id");

    if (!invitationId) {
      return NextResponse.json({ error: "招待IDが必要です" }, { status: 400 });
    }

    // Delete the invitation
    const { error: deleteError } = await supabase
      .from("staff_invitations")
      .delete()
      .eq("id", invitationId)
      .eq("salon_id", currentUser.salonId);

    if (deleteError) {
      logger.error("Delete error:", deleteError);
      return NextResponse.json(
        { error: `招待の削除に失敗しました: ${deleteError.message}` },
        { status: 500 },
      );
    }

    // Create audit log
    await supabase.from("audit_logs").insert({
      salon_id: currentUser.salonId,
      user_id: currentUser.id,
      action: "invitation.deleted",
      resource: "staff_invitations",
      resource_id: invitationId,
    });

    return NextResponse.json({
      success: true,
      message: "招待を削除しました",
    });
  } catch (error) {
    logger.error("API error:", error);
    return NextResponse.json({ error: JAPANESE_TERMS.error }, { status: 500 });
  }
}
