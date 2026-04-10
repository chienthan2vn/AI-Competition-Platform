from typing import Any, Optional, Generic, TypeVar
from pydantic import BaseModel

T = TypeVar("T")

class APIResponse(BaseModel, Generic[T]):
    status: str = "success"
    message: Optional[str] = None
    data: Optional[T] = None
    errors: Optional[Any] = None

def success_response(data: Any = None, message: str = "Operation successful") -> APIResponse:
    return APIResponse(status="success", message=message, data=data)

def error_response(message: str = "Operation failed", errors: Any = None, status: str = "error") -> APIResponse:
    return APIResponse(status=status, message=message, errors=errors)
