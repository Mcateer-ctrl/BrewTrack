from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from database import get_db
from models import Brew, ExpenseItem
from schemas import ExpenseItemCreate, ExpenseItemResponse

router = APIRouter(prefix="/api", tags=["expenses"])


@router.get("/brews/{brew_id}/expenses", response_model=List[ExpenseItemResponse])
def list_expenses(brew_id: int, db: Session = Depends(get_db)):
    brew = db.query(Brew).filter(Brew.id == brew_id).first()
    if not brew:
        raise HTTPException(status_code=404, detail="Brew not found")
    return db.query(ExpenseItem).filter(ExpenseItem.brew_id == brew_id).order_by(ExpenseItem.created_at.desc()).all()


@router.post("/brews/{brew_id}/expenses", response_model=ExpenseItemResponse, status_code=201)
def create_expense(brew_id: int, expense_in: ExpenseItemCreate, db: Session = Depends(get_db)):
    brew = db.query(Brew).filter(Brew.id == brew_id).first()
    if not brew:
        raise HTTPException(status_code=404, detail="Brew not found")
    expense = ExpenseItem(brew_id=brew_id, **expense_in.model_dump())
    db.add(expense)
    db.commit()
    db.refresh(expense)
    return expense


@router.delete("/expenses/{expense_id}", status_code=204)
def delete_expense(expense_id: int, db: Session = Depends(get_db)):
    expense = db.query(ExpenseItem).filter(ExpenseItem.id == expense_id).first()
    if not expense:
        raise HTTPException(status_code=404, detail="Expense not found")
    db.delete(expense)
    db.commit()
    return None
