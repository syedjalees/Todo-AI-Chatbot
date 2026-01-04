"""
Language Router

API endpoints for managing user language preferences.
"""

from typing import Annotated
from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select
from pydantic import BaseModel
from datetime import datetime

from ..database import get_session
from ..dependencies import get_current_user
from ..models import User, LanguagePreference, LanguagePreferenceRead, LanguagePreferenceUpdate


router = APIRouter()


@router.get("/preference", response_model=LanguagePreferenceRead)
async def get_language_preference(
    current_user: Annotated[User, Depends(get_current_user)],
    session: Annotated[Session, Depends(get_session)]
):
    """
    Get user's language preference.

    Returns default 'en' if no preference has been set.
    """
    try:
        pref = session.exec(
            select(LanguagePreference).where(LanguagePreference.user_id == current_user.id)
        ).first()

        if not pref:
            # Return default
            return LanguagePreferenceRead(
                user_id=current_user.id,
                language_code="en",
                updated_at=datetime.utcnow()
            )

        return LanguagePreferenceRead(
            user_id=pref.user_id,
            language_code=pref.language_code,
            updated_at=pref.updated_at
        )

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get language preference: {str(e)}")


@router.put("/preference", response_model=LanguagePreferenceRead)
async def update_language_preference(
    preference_update: LanguagePreferenceUpdate,
    current_user: Annotated[User, Depends(get_current_user)],
    session: Annotated[Session, Depends(get_session)]
):
    """
    Update user's language preference.

    Creates new preference if it doesn't exist.
    """
    # Validate language code
    if preference_update.language_code not in ["en", "ur"]:
        raise HTTPException(
            status_code=400,
            detail="Invalid language code. Must be 'en' or 'ur'."
        )

    try:
        # Check if preference exists
        pref = session.exec(
            select(LanguagePreference).where(LanguagePreference.user_id == current_user.id)
        ).first()

        if pref:
            # Update existing
            pref.language_code = preference_update.language_code
            pref.updated_at = datetime.utcnow()
        else:
            # Create new
            pref = LanguagePreference(
                user_id=current_user.id,
                language_code=preference_update.language_code
            )

        session.add(pref)
        session.commit()
        session.refresh(pref)

        return LanguagePreferenceRead(
            user_id=pref.user_id,
            language_code=pref.language_code,
            updated_at=pref.updated_at
        )

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to update language preference: {str(e)}")
