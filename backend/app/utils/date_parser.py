from datetime import datetime, timedelta
from typing import Tuple, Optional

def parse_date(date_string: str) -> Optional[datetime]:
    """
    Parse date string in format YYYY-MM-DD.
    """
    try:
        return datetime.strptime(date_string, "%Y-%m-%d")
    except ValueError:
        return None

def format_date(date: datetime) -> str:
    """
    Format date as YYYY-MM-DD string.
    """
    return date.strftime("%Y-%m-%d")

def calculate_end_date(start_date: str, days: int) -> str:
    """
    Calculate end date based on start date and number of days.
    """
    start = parse_date(start_date)
    if not start:
        raise ValueError(f"Invalid start date: {start_date}")
    
    if days < 1:
        raise ValueError("Days must be at least 1")
    
    end = start + timedelta(days=days - 1)
    return format_date(end)

def is_valid_date_range(start_date: str, days: int) -> bool:
    """
    Validate that start date and days form a valid range.
    """
    start = parse_date(start_date)
    if not start:
        return False
    
    return 1 <= days <= 365

def get_date_range(start_date: str, days: int) -> Tuple[str, str]:
    """
    Get start and end dates for a learning path.
    """
    start = parse_date(start_date)
    if not start:
        raise ValueError(f"Invalid start date: {start_date}")
    
    end = start + timedelta(days=days - 1)
    return format_date(start), format_date(end)
