from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime

from app.db.session import get_db
from app.api.deps import require_roles
from app.core.security import hash_password
from app.models.user import User, UserRole
from app.models.document import Document
from app.models.trade import TradeTransaction, TradeStatus
from app.models.ledger import LedgerEntry
from app.models.audit import AuditLog
from app.schemas.user import UserResponse

router = APIRouter(prefix="/admin", tags=["Admin"])


class AdminUserCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=255)
    email: EmailStr
    password: str = Field(..., min_length=8)
    org_name: str = Field(..., min_length=1, max_length=255)
    role: UserRole


class AdminUserRoleUpdate(BaseModel):
    role: UserRole


class AuditLogResponse(BaseModel):
    id: int
    admin_id: Optional[int]
    admin_email: Optional[str] = None
    action: str
    target_type: Optional[str]
    target_id: Optional[int]
    timestamp: datetime

    class Config:
        from_attributes = True


class AdminStatsResponse(BaseModel):
    total_users: int
    total_documents: int
    total_trades: int
    disputed_trades: int
    ledger_entries: int


def _record_audit(
    db: Session,
    admin_id: int,
    action: str,
    target_type: str,
    target_id: Optional[int] = None,
) -> None:
    log = AuditLog(
        admin_id=admin_id,
        action=action,
        target_type=target_type,
        target_id=target_id,
    )
    db.add(log)


@router.get("/stats", response_model=AdminStatsResponse)
def get_admin_stats(
    current_user: User = Depends(require_roles([UserRole.ADMIN])),
    db: Session = Depends(get_db),
):
    """Get system-wide counts for the admin panel."""
    return AdminStatsResponse(
        total_users=db.query(User).count(),
        total_documents=db.query(Document).count(),
        total_trades=db.query(TradeTransaction).count(),
        disputed_trades=db.query(TradeTransaction)
        .filter(TradeTransaction.status == TradeStatus.DISPUTED)
        .count(),
        ledger_entries=db.query(LedgerEntry).count(),
    )


@router.get("/users", response_model=List[UserResponse])
def list_users(
    current_user: User = Depends(require_roles([UserRole.ADMIN])),
    db: Session = Depends(get_db),
):
    """List all users in the system."""
    return db.query(User).order_by(User.id.asc()).all()


@router.post("/users", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def create_user(
    payload: AdminUserCreate,
    current_user: User = Depends(require_roles([UserRole.ADMIN])),
    db: Session = Depends(get_db),
):
    """Provision a new user with any role (Admin only)."""
    existing = db.query(User).filter(User.email == payload.email).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered",
        )

    new_user = User(
        name=payload.name,
        email=payload.email,
        password=hash_password(payload.password),
        role=payload.role,
        org_name=payload.org_name,
    )
    db.add(new_user)
    db.flush()

    _record_audit(
        db,
        admin_id=current_user.id,
        action=f"Provisioned {payload.role.value} user {payload.email}",
        target_type="user",
        target_id=new_user.id,
    )
    db.commit()
    db.refresh(new_user)
    return new_user


@router.patch("/users/{user_id}/role", response_model=UserResponse)
def update_user_role(
    user_id: int,
    payload: AdminUserRoleUpdate,
    current_user: User = Depends(require_roles([UserRole.ADMIN])),
    db: Session = Depends(get_db),
):
    """Update a user's role (Admin only)."""
    target = db.query(User).filter(User.id == user_id).first()
    if not target:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    if target.id == current_user.id and payload.role != UserRole.ADMIN:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot demote your own admin account",
        )

    old_role = target.role.value
    target.role = payload.role
    _record_audit(
        db,
        admin_id=current_user.id,
        action=f"Changed role for {target.email} from {old_role} to {payload.role.value}",
        target_type="user",
        target_id=target.id,
    )
    db.commit()
    db.refresh(target)
    return target


@router.delete("/users/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_user(
    user_id: int,
    current_user: User = Depends(require_roles([UserRole.ADMIN])),
    db: Session = Depends(get_db),
):
    """Delete a user (Admin only)."""
    target = db.query(User).filter(User.id == user_id).first()
    if not target:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    if target.id == current_user.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot delete your own active admin account",
        )

    email = target.email
    db.delete(target)
    _record_audit(
        db,
        admin_id=current_user.id,
        action=f"Deleted user {email}",
        target_type="user",
        target_id=user_id,
    )
    db.commit()
    return None


@router.get("/audit-logs", response_model=List[AuditLogResponse])
def list_audit_logs(
    current_user: User = Depends(require_roles([UserRole.ADMIN, UserRole.AUDITOR])),
    db: Session = Depends(get_db),
):
    """List recent admin audit logs."""
    logs = db.query(AuditLog).order_by(AuditLog.timestamp.desc(), AuditLog.id.desc()).limit(100).all()
    results: List[AuditLogResponse] = []
    for log in logs:
        results.append(
            AuditLogResponse(
                id=log.id,
                admin_id=log.admin_id,
                admin_email=log.admin.email if log.admin else None,
                action=log.action,
                target_type=log.target_type,
                target_id=log.target_id,
                timestamp=log.timestamp,
            )
        )
    return results
