import pytest
from app.services.n8n_service import N8nService
from app.utils.date_parser import (
    parse_date, format_date, calculate_end_date, 
    is_valid_date_range, get_date_range
)

def test_parse_date():
    """Test date parsing."""
    date = parse_date("2026-01-25")
    assert date is not None
    assert date.year == 2026
    assert date.month == 1
    assert date.day == 25

def test_parse_invalid_date():
    """Test parsing invalid date."""
    date = parse_date("invalid")
    assert date is None

def test_format_date():
    """Test date formatting."""
    from datetime import datetime
    date = datetime(2026, 1, 25)
    formatted = format_date(date)
    assert formatted == "2026-01-25"

def test_calculate_end_date():
    """Test end date calculation."""
    end = calculate_end_date("2026-01-25", 7)
    assert end == "2026-01-31"

def test_calculate_end_date_single_day():
    """Test end date for single day."""
    end = calculate_end_date("2026-01-25", 1)
    assert end == "2026-01-25"

def test_is_valid_date_range():
    """Test date range validation."""
    assert is_valid_date_range("2026-01-25", 7) is True
    assert is_valid_date_range("invalid", 7) is False
    assert is_valid_date_range("2026-01-25", 0) is False
    assert is_valid_date_range("2026-01-25", 366) is False

def test_get_date_range():
    """Test getting date range."""
    start, end = get_date_range("2026-01-25", 7)
    assert start == "2026-01-25"
    assert end == "2026-01-31"
